# K2 pour Fluidd : caméra et CFS

Extension pour Brave, Chrome et Edge qui ajoute au tableau de bord **Fluidd** d'une imprimante Creality K2 :

- la **caméra** en direct ;
- le **CFS** : couleurs, matières, filament restant, température et humidité.

Sans accès root, sans rien modifier sur l'imprimante, sans rien configurer.

![Le CFS affiché dans Fluidd](docs/cfs.png)

> **In English:** a Brave / Chrome / Edge extension that adds the live camera and CFS status of a Creality K2 to its Fluidd dashboard. No root, no configuration. Download the ZIP from the Releases page, unzip it, then "Load unpacked" in your browser's extensions page. The interface is in French.

## Installation

1. Téléchargez le fichier ZIP depuis la [dernière version](https://github.com/bideur2006-code/k2-fluidd/releases/latest) et décompressez-le à un emplacement définitif.
2. Ouvrez `brave://extensions`, `chrome://extensions` ou `edge://extensions`.
3. Activez le **Mode développeur**.
4. Cliquez sur **Charger l'extension non empaquetée** et choisissez le dossier.
5. Ouvrez `http://ADRESSE_DE_VOTRE_IMPRIMANTE:4408`.

## Comment ça marche

| Fichier | Rôle |
|---|---|
| `fluidd.js` | ajoute le panneau au tableau de bord et lit le CFS via Moonraker |
| `camera.html`, `camera.js` | demande le flux WebRTC à l'imprimante (port 8000) |
| `manifest.json` | déclaration de l'extension |

La caméra doit passer par une page de l'extension : une page web ordinaire masque l'adresse locale du PC, et l'imprimante ne peut alors pas lui envoyer l'image.

## Bon à savoir

- Le PC et l'imprimante doivent être sur le même réseau (ou des réseaux routés entre eux).
- La caméra peut refuser un second spectateur : fermez Creality Print si l'image reste noire.
- Testé sur une **Creality K2 avec un CFS**, Fluidd 1.30, avec Brave. Les autres modèles (K2 Plus, K2 Pro) n'ont pas été essayés.
- L'extension s'active uniquement sur les pages Fluidd servies sur le port 4408. Elle n'envoie rien sur Internet.

Projet indépendant, non affilié à Creality ni à Fluidd.

Licence [MIT](LICENSE).
