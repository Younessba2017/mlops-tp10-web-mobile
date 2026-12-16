import requests

origines = [
    "http://localhost:8081",
    "http://localhost:8082",
    "http://localhost:9999",
]

for origine in origines:
    reponse = requests.options(
        "http://localhost:8000/v1/predict",
        timeout=5,
        headers={
            "Origin": origine,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type,x-api-key",
        },
    )
    autorisee = reponse.headers.get("Access-Control-Allow-Origin") == origine
    verdict = "autorisee" if autorisee else "REFUSEE"
    print(f"{origine:24} -> {reponse.status_code} {verdict}")
