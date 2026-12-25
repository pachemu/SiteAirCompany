import json
import urllib.request
import urllib.parse

def search_overpass(city, amenity_type):
    # Overpass API позволяет делать запросы к OpenStreetMap для получения конкретных объектов (отели, рестораны и т.д.)
    # amenity_type может быть: 'hotel', 'restaurant', 'cafe'
    
    overpass_url = "https://overpass-api.de/api/interpreter"
    
    # Запрос на поиск объектов в заданном городе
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
                        "type": tags.get("tourism") or tags.get("amenity"),
                        "phone": tags.get("phone") or tags.get("contact:phone") or "Не указан",
                        "website": tags.get("website") or "Не указан"
                    })
            return places
    except Exception as e:
        print(f"Ошибка Overpass API: {e}")
        return []

if __name__ == "__main__":
    print("Поиск отелей в Севастополе через Overpass API (OpenStreetMap)...")
    hotels = search_overpass("Севастополь", "hotel")
    print(f"Найдено объектов: {len(hotels)}")
    for h in hotels[:5]:
        print(f"- {h['name']} | Телефон: {h['phone']} | Сайт: {h['website']}")
