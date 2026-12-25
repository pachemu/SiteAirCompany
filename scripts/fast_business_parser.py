#!/usr/init/env python3
import os
import json
import csv
import time
import requests

CITIES = ["Севастополь", "Ялта"]
CATEGORIES = {
    "hotel": ["hotel", "guest_house"],
    "restaurant": ["restaurant", "cafe"],
    "clinic": ["clinic", "pharmacy"]
}

def query_overpass(city, cat_group, values):
    overpass_url = "https://overpass-api.de/api/interpreter"
    tags_query = "".join([f'node["tourism"="{v}"](area.searchArea);way["tourism"="{v}"](area.searchArea);node["amenity"="{v}"](area.searchArea);way["amenity"="{v}"](area.searchArea);' for v in values])
    
    query = f"""
    [out:json][timeout:15];
    area[name="{city}"]->.searchArea;
    ({tags_query});
    out body;
    >;
    out skel qt;
    """
    try:
        resp = requests.post(overpass_url, data=query.encode("utf-8"), headers={"User-Agent": "SiteAirBot/1.0"}, timeout=20)
        if resp.status_code == 200:
            return resp.json().get("elements", [])
    except Exception as e:
        print(f"Ошибка {city} {cat_group}: {e}")
    return []

def main():
    os.makedirs("out", exist_ok=True)
    all_leads = []
    
    for city in CITIES:
        print(f"Сбор данных для: {city}...")
        for cat_group, vals in CATEGORIES.items():
            elements = query_overpass(city, cat_group, vals)
            for el in elements:
                tags = el.get("tags", {})
                name = tags.get("name")
                if not name:
                    continue
                all_leads.append({
                    "name": name,
                    "city": city,
                    "category": cat_group,
                    "phone": tags.get("phone") or tags.get("contact:phone") or "Не указан",
                    "website": tags.get("website") or tags.get("contact:website") or "Не указан",
                    "address": tags.get("addr:street", "") + " " + tags.get("addr:housenumber", "")
                })
            time.sleep(0.5)
            
    # Удаляем дубликаты по имени и городу
    unique = {}
    for l in all_leads:
        unique[f"{l['name']}_{l['city']}"] = l
    result_list = list(unique.values())
    
    print(f"Найдено уникальных бизнесов: {len(result_list)}")
    
    # Проверка сайтов
    for lead in result_list:
        site = lead["website"]
        if site != "Не указан":
            if not site.startswith("http"):
                site = "http://" + site
            try:
                r = requests.get(site, timeout=3, allow_redirects=True)
                lead["website_status"] = "Доступен" if r.status_code < 400 else f"Код {r.status_code}"
            except:
                lead["website_status"] = "Недоступен"
        else:
            lead["website_status"] = "Нет сайта"

    with open("out/businesses_fast.json", "w", encoding="utf-8") as f:
        json.dump(result_list, f, ensure_ascii=False, indent=2)
        
    with open("out/businesses_fast.csv", "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=["name", "city", "category", "phone", "website", "website_status", "address"])
        writer.writeheader()
        writer.writerows(result_list)
        
    print("Сохранено в out/businesses_fast.json и out/businesses_fast.csv")

if __name__ == "__main__":
    main()
