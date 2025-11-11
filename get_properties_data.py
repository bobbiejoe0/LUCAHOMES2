import requests
import json

def get_properties_data():
    url = "http://127.0.0.1:3012/api/properties"
    try:
        response = requests.get(url)
        response.raise_for_status()  # Raise an exception for HTTP errors
        data = response.json()
        
        if "data" in data and isinstance(data["data"], list):
            print("Properties Data:")
            for prop in data["data"]:
                prop_id = prop.get("id", "N/A")
                section = prop.get("section", "N/A")
                property_type = prop.get("property_type", "N/A")
                print(f"  ID: {prop_id}, Section: {section}, Property Type: {property_type}")
        else:
            print("No 'data' array found in the response or it's not a list.")

    except requests.exceptions.RequestException as e:
        print(f"Error fetching data: {e}")
    except json.JSONDecodeError as e:
        print(f"Error decoding JSON: {e}")

if __name__ == "__main__":
    get_properties_data()