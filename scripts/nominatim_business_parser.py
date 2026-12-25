#!/usr/bin/env python3
import os
import json
import csv
import time
import urllib.parse
import requests

QUERIES = [
    "отель Севастополь",
    "ресторан Севастополь",
    "кафе Севастополь",
    "клиника Севастополь",
    "гостиница Ялта",
    "ресторан Ялта",
    "кафе Ялта",
    "медицинский центр Ялта",
    "отель Симферополь",
    "ресторан Симферополь"
]

def search_nominatim(query):
    url = f"https://nominatim.openstreetmap.org/search?q={urllib.parse.quote(query)}&format=json&limit=20&addressdetails=1"
    headers = {"User-Agent": "SiteAirNominatimParser/1.0 (contact@siteair.company)"}
    try:
        resp = requests.get(url, headers=headers, timeout=10)
        if resp.status_code == 200:
            return resp.json()
    except Exception as e:
        print(f"Ошибка Nominatim для '{query}': {e}")
    return []

def main():
    os.makedirs("out", exist_ok=True)
    all_leads = []
    
    print("=== ЗАПУСК НОМИНАТИМ ПАРСЕРА БИЗНЕСОВ ===")
    for q in QUERIES:
        print(f"Поиск: {q}...")
        results = search_nominatim(q)
        for item in results:
            display_name = item.get("display_name", "")
            lat = item.get("lat")
            lon = item.get("lon")
            place_type = item.get("type")
            class_type = item.get("class")
            
            all_leads.append({
                "name": display_name,
                "query": q,
                "type": place_type,
                "class": class_type,
                "lat": lat,
                "lon": lon,
                "website": "Не указан в Nominatim",
                "phone": "Не указан в Nominatim"
            })
        time.sleep(1) # вежливая пауза 1 сек для Nominatim API
        
    # Уникальные по имени
    unique = {l["name"]: l for l in all_leads}
    leads_list = list(unique.values())
    
    print(f"\nВсего найдено уникальных объектов: {len(leads_list)}")
    
    json_path = "out/businesses_nominatim.json"
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(leads_list, f, ensure_ascii=False, indent=2)
        
    csv_path = "out/businesses_nominatim.csv"
    with open(csv_path, "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=["name", "query", "type", "class", "lat", "lon", "website", "phone"])
        writer.writeheader()
        writer.writerows(leads_list)
        
    print(f"Сохранено в {json_path} и {csv_path}")

if __name__ == "__main__":
    main()
