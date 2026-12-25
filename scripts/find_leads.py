import json
import urllib.request
import urllib.parse

def search_openstreetmap(query, limit=10):
    # Используем Nominatim API (OpenStreetMap) для поиска точек по Крыму бесплатно и без ключей
    encoded_query = urllib.parse.quote(query)
    url = f"https://nominatim.openstreetmap.org/search?q={encoded_query}&format=json&limit={limit}&addressdetails=1"
    
    req = urllib.request.Request(
        url, 
        headers={"User-Agent": "SiteAirCompanyOutreachBot/1.0"}
    )
    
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
                })
            return results
    except Exception as e:
        print(f"Ошибка при запросе: {e}")
        return []

if __name__ == "__main__":
    print("Пример автоматического поиска точек (отели / гостиницы в Ялте) через открытый API:")
    found = search_openstreetmap("гостиница Ялта Крым", limit=5)
    for idx, place in enumerate(found, 1):
        print(f"{idx}. {place['name']} (Координаты: {place['lat']}, {place['lon']})")
