import socket

with socket.socket() as serveur:
    serveur.bind(("127.0.0.1", 8998))
    serveur.listen()
    serveur.settimeout(1)
    print("Serveur muet sur le port 8998", flush=True)

    connexions = []
    try:
        while True:
            try:
                connexion, _ = serveur.accept()
                connexions.append(connexion)
            except TimeoutError:
                pass
    except KeyboardInterrupt:
        pass
    finally:
        for connexion in connexions:
            connexion.close()
