"""Best-known universities in Kazakhstan, most famous first.

Based on national reputation and the QS World University Rankings 2026
(where 20 Kazakh universities are listed). The list decides the default
order of the universities page: these come first, the rest follow A-Z.
"""

FAMOUS_UNIVERSITIES = [
    "Nazarbayev University",
    "Al-Farabi Kazakh National University",
    "L.N. Gumilyov Eurasian National University",
    "KIMEP University",
    "Satbayev University",
    "Kazakh-British Technical University",
    "Suleyman Demirel University",
    "Astana IT University",
    "Abai Kazakh National Pedagogical University",
    "Narxoz University",
    "Asfendiyarov Kazakh National Medical University",
    "Maqsut Narikbayev University",
    "International Information Technology University",
    "Ablai Khan University of International Relations and World Languages",
    "Kazakh-German University",
    "Buketov Karaganda University",
    "Auezov South Kazakhstan University",
    "Khoja Akhmet Yassawi International Kazakh-Turkish University",
    "Seifullin Kazakh Agrotechnical Research University",
    "Astana Medical University",
]

# Universities that are not in the list above get this rank (they sort last)
UNRANKED = 1000

# How many of the famous ones get the "Top" badge
TOP_COUNT = 10


def rank_for(name):
    try:
        return FAMOUS_UNIVERSITIES.index(name) + 1
    except ValueError:
        return UNRANKED
