#!/usr/bin/env python3
"""
Универсальный парсер бизнесов и сайтов через OpenStreetMap Overpass API
с проверкой доступности веб-сайтов и экспортом в JSON/CSV.
"""

import os
import json
import csv
import time
import urllib.parse
import requests
from datetime import datetime

# Список городов для поиска
CITIES = ["Севастополь", "Ялта", "Симферополь", "Евпатория", "Керчь"]

# Категории бизнеса в OSM (теги amenity, tourism, shop, healthcare)
CATEGORIES = {
    "hotel": ["hotel", "guest_house", "hostel", "apartment"],
    "restaurant": ["restaurant", "cafe", "fast_food", "bar", "pub"],
    "clinic": ["clinic", "doctors", "dentist", "pharmacy"],
    "shop": ["supermarket", "convenience", "mall", "clothes"]
}

def query_overpass(city, category_group, values):
    overpass_url = "https://overpass-api.de/api/interpreter"
    
    # Формируем условие для Overpass QL
    conditions = []
    for val in values:
        conditions.append(f'node["tourism"="{val}"](area.searchArea);')
        conditions.append(f'way["tourism"="{val}"](area.searchArea);')
        conditions.append(f'node["amenity"="{val}"](area.searchArea);')
        conditions.append(f'way["amenity"="{val}"](area.searchArea);')
        conditions.append(f'node["shop"="{val}"](area.searchArea);')
        conditions.append(f'way["shop"="{val}"](area.searchArea);')
        conditions.append(f'node["healthcare"="{val}"](area.searchArea);')
        conditions.append(f'way["healthcare"="{val}"](area.searchArea);')
        
    query_inner = "\n".join(conditions)
    
    query = f"""
    [out:json][timeout:30];
    area[name="{city}"]->.searchArea;
    (
      {query_inner}
    );
    out body;
    >;
    out skel qt;
    """
    
    headers = {
        "User-Agent": "SiteAirBusinessParser/2.0 (contact@siteair.company)",
        "Content-Type": "text/plain"
    }
    
    try:
        response = requests.post(overpass_url, data=query.encode("utf-8"), headers=headers, timeout=35)
        if response.status_code == 200:
            data = response.json()
            return data.get("elements", [])
    except Exception as e:
        print(f"[{city}] Ошибка запроса Overpass для {category_group}: {e}")
    
    return []

def check_website(url):
    if not url or url == "Не указан" or url == "Нет в OSM":
        return {"status": "Нет сайта", "code": None, "ssl": False}
    
    if not url.startswith("http://") and not url.startswith("https://"):
        url = "http://" + url
        
    try:
        start_time = time.time()
        resp = requests.get(url, timeout=5, allow_redirects=True, headers={"User-Agent": "Mozilla/5.0"})
        duration = round(time.time() - start_time, 2)
        return {
            "status": "Доступен",
            "code": resp.status_code,
            "ssl": url.startswith("https://"),
            "response_time_sec": duration,
            "final_url": resp.url
        }
    except requests.exceptions.SSLError:
        return {"status": "Ошибка SSL", "code": None, "ssl": False}
    except requests.exceptions.Timeout:
        return {"status": "Таймаут", "code": None, "ssl": url.startswith("https://")}
    except Exception as e:
        return {"status": "Недоступен", "code": None, "ssl": url.startswith("https://")}

def parse_all_businesses():
    all_leads = []
    os.makedirs("out", exist_ok=True)
    
    print("=== ЗАПУСК УНИВЕРСАЛЬНОГО ПАРСЕРА БИЗНЕСОВ И САЙТОВ ===")
    
    for city in CITIES:
        print(f"\n[Город: {city}] Сбор объектов...")
        for cat_group, tags_list in CATEGORIES.items():
            print(f"  -> Категория: {cat_group}...")
            elements = query_overpass(city, cat_group, tags_list)
            
            unique_places = {}
            for el in elements:
                tags = el.get("tags", {})
                name = tags.get("name")
                if not name:
                    continue
                
                # Извлекаем контакты
                phone = tags.get("phone") or tags.get("contact:phone") or tags.get("mobile") or "Не указан"
                website = tags.get("website") or tags.get("contact:website") or tags.get("url") or "Не указан"
                email = tags.get("email") or tags.get("contact:email") or "Не указан"
                address = f"{tags.get('addr:street', '')} {tags.get('addr:housenumber', '')}".strip() or tags.get("addr:full") or "Не указан"
                
                place_id = f"{name}_{city}"
                if place_id not in unique_places:
                    unique_places[place_id] = {
                        "name": name,
                        "city": city,
                        "category": cat_group,
                        "sub_type": tags.get("tourism") or tags.get("amenity") or tags.get("shop") or tags.get("healthcare") or cat_group,
                        "phone": phone,
                        "email": email,
                        "website": website,
                        "address": address,
                        "lat": el.get("lat") or el.get("center", {}).get("lat"),
                        "lon": el.get("lon") or el.get("center", {}).get("lon"),
                    }
            
            group_list = list(unique_places.values())
            print(f"     Найдено уникальных: {len(group_list)}")
            all_leads.extend(group_list)
            time.sleep(1) # пауза между запросами к Overpass API
            
    print(f"\nВсего найдено сырых бизнесов: {len(all_leads)}")
    print("Проверка работоспособности сайтов...")
    
    checked_leads = []
    for idx, lead in enumerate(all_leads, 1):
        site_info = check_website(lead["website"])
        lead["website_status"] = site_info["status"]
        lead["http_code"] = site_info.get("code")
        lead["is_https"] = site_info.get("ssl", False)
        lead["response_time_sec"] = site_info.get("response_time_sec")
        checked_leads.append(lead)
        if idx % 20 == 0:
            print(f"  Проверено сайтов: {idx}/{len(all_leads)}")
            
    # Сохранение в JSON
    json_path = "out/businesses_all.json"
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(checked_leads, f, ensure_ascii=False, indent=2)
        
    # Сохранение в CSV
    csv_path = "out/businesses_all.csv"
    keys = ["name", "city", "category", "sub_type", "phone", "email", "website", "website_status", "http_code", "is_https", "address", "lat", "lon"]
    with open(csv_path, "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=keys, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(checked_leads)
        
    print(f"\nГотово!")
    print(f"JSON сохранен в: {json_path}")
    print(f"CSV сохранен в: {csv_path}")
    
    # Статистика
    with_website = sum(1 for l in checked_leads if l["website"] != "Не указан")
    active_website = sum(1 for l in checked_leads if l["website_status"] == "Доступен")
    print(f"Всего бизнесов: {len(checked_leads)}")
    print(f"С указанным сайтом: {with_website}")
    print(f"С работающим сайтом: {active_website}")

if __name__ == "__main__":
    parse_all_businesses()
