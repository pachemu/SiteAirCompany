import json
import urllib.request
import urllib.parse

def search_nominatim(query):
    url = f"https://nominatim.openstreetmap.org/search?q={urllib.parse.quote(query)}&format=json&limit=20&addressdetails=1"
    req = urllib.request.Request(url, headers={"User-Agent": "SiteAirCompanyLeadGen/1.0"})
    try:
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode("utf-8"))
            results = []
            for item in data:
                results.append({
                    "name": item.get("display_name"),
                    "lat": item.get("lat"),
                    "lon": item.get("lon"),
                    "type": item.get("type"),
                    "class": item.get("class")
                })
            return results
    except Exception as e:
        print(f"Ошибка: {e}")
        return []

if __name__ == "__main__":
    queries = [
        "гостиница Ялта",
        "мини-отель Севастополь",
        "гостевой дом Алушта",
        "кафе Симферополь"
    ]
    
    all_results = []
    for q in queries:
        print(f"Поиск по запросу: {q}")
        res = search_nominatim(q)
        all_results.extend(res)
        
    print(f"\nНайдено точек: {len(all_results)}")
    for idx, item in enumerate(all_results[:10], 1):
        print(f"{idx}. {item['name']} (координаты: {item['lat']}, {item['lon']})")
        
    import os
    os.makedirs("out", exist_ok=True)
    with open("out/nominatim_leads.json", "w", encoding="utf-8") as f:
        json.dump(all_results, f, ensure_ascii=False, indent=2)
    print("\nРезультаты сохранены в out/nominatim_leads.json")
