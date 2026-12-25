import json
import urllib.request

def search_overpass(city, amenity_type):
    overpass_url = "https://overpass-api.de/api/interpreter"
    query = f"""
    [out:json][timeout:25];
    area[name="{city}"]->.searchArea;
    (
      node["tourism"="{amenity_type}"](area.searchArea);
      way["tourism"="{amenity_type}"](area.searchArea);
      node["amenity"="{amenity_type}"](area.searchArea);
      way["amenity"="{amenity_type}"](area.searchArea);
    );
    out body;
    >;
    out skel qt;
    """
    req = urllib.request.Request(
        overpass_url,
        data=query.encode("utf-8"),
        headers={"User-Agent": "SiteAirCompanyBot/1.0", "Content-Type": "text/plain"}
    )
    try:
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode("utf-8"))
            elements = data.get("elements", [])
            places = []
            for el in elements:
                tags = el.get("tags", {})
                if "name" in tags:
                    places.append({
                        "name": tags.get("name"),
                        "category": amenity_type,
                        "phone": tags.get("phone") or tags.get("contact:phone") or "Нет в OSM",
                        "website": tags.get("website") or tags.get("contact:website") or "Нет в OSM"
                    })
            return places
    except Exception as e:
        print(f"Ошибка: {e}")
        return []

if __name__ == "__main__":
    cities = ["Севастополь", "Ялта"]
    all_leads = []
    
    for city in cities:
        print(f"Сбор данных для города: {city}...")
        hotels = search_overpass(city, "hotel")
        cafes = search_overpass(city, "cafe")
        all_leads.extend(hotels + cafes)
        
    print(f"\nВсего найдено объектов: {len(all_leads)}\n")
    for idx, lead in enumerate(all_leads[:15], 1):
        print(f"{idx}. [{lead['category'].upper()}] {lead['name']} | Телефон: {lead['phone']} | Сайт: {lead['website']}")
        
    import os
    os.makedirs("out", exist_ok=True)
    with open("out/leads_export.json", "w", encoding="utf-8") as f:
        json.dump(all_leads, f, ensure_ascii=False, indent=2)
    print("\nПолный список сохранен в out/leads_export.json")
