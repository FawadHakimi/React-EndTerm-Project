import random

from django.core.management.base import BaseCommand
from django.db import transaction

from api.models import University, Program
from api.rankings import rank_for

# (name, city, type)
REAL_UNIVERSITIES = [
    # Almaty
    ("Al-Farabi Kazakh National University", "Almaty", "national"),
    ("Kazakh-British Technical University", "Almaty", "private"),
    ("Satbayev University", "Almaty", "national"),
    ("Abai Kazakh National Pedagogical University", "Almaty", "national"),
    ("Kazakh National Agrarian Research University", "Almaty", "national"),
    ("Asfendiyarov Kazakh National Medical University", "Almaty", "national"),
    ("Kazakh-German University", "Almaty", "state"),
    ("International Information Technology University", "Almaty", "private"),
    ("Suleyman Demirel University", "Almaty", "private"),
    ("KIMEP University", "Almaty", "private"),
    ("Narxoz University", "Almaty", "private"),
    ("Almaty Management University", "Almaty", "private"),
    ("Turan University", "Almaty", "private"),
    ("Caspian University", "Almaty", "private"),
    ("Zhurgenov Kazakh National Academy of Arts", "Almaty", "national"),
    ("Kurmangazy Kazakh National Conservatory", "Almaty", "national"),
    ("Ryskulov Kazakh Economic University", "Almaty", "state"),
    ("Kazakh Academy of Sports and Tourism", "Almaty", "state"),
    ("Almaty University of Power Engineering and Telecommunications", "Almaty", "state"),
    ("University of International Business", "Almaty", "private"),
    ("Almaty Technological University", "Almaty", "state"),
    ("Ablai Khan University of International Relations and World Languages", "Almaty", "national"),
    ("Kazakh Academy of Labour and Social Relations", "Almaty", "private"),
    ("Kazakh Leading Academy of Architecture and Civil Engineering", "Almaty", "private"),
    ("Kazakh National Women's Pedagogical University", "Almaty", "state"),
    ("Kunaev University", "Almaty", "private"),
    ("Esbulatov Almaty Academy of the Ministry of Internal Affairs", "Almaty", "state"),
    ("Kazakh Academy of Transport and Communications", "Almaty", "state"),
    ("Academy of Logistics and Transport", "Almaty", "private"),
    ("Kainar University", "Almaty", "private"),
    ("Almaty Academy of Economics and Statistics", "Almaty", "private"),
    ("Academy of Civil Aviation", "Almaty", "private"),
    # Astana
    ("Nazarbayev University", "Astana", "national"),
    ("L.N. Gumilyov Eurasian National University", "Astana", "national"),
    ("Astana IT University", "Astana", "state"),
    ("Seifullin Kazakh Agrotechnical Research University", "Astana", "national"),
    ("Astana Medical University", "Astana", "national"),
    ("Kazakh University of Technology and Business", "Astana", "private"),
    ("Kazakh National University of Arts", "Astana", "national"),
    ("Kazakh University of Economics, Finance and International Trade", "Astana", "private"),
    ("Esil University", "Astana", "private"),
    ("Astana International University", "Astana", "private"),
    ("Maqsut Narikbayev University", "Astana", "private"),
    ("Turan-Astana University", "Astana", "private"),
    ("National Defense University", "Astana", "state"),
    ("Academy of Public Administration under the President", "Astana", "national"),
    # Shymkent
    ("Auezov South Kazakhstan University", "Shymkent", "state"),
    ("South Kazakhstan Medical Academy", "Shymkent", "state"),
    ("Shymkent University", "Shymkent", "private"),
    ("Miras University", "Shymkent", "private"),
    ("South Kazakhstan Pedagogical University", "Shymkent", "state"),
    # Turkistan
    ("Khoja Akhmet Yassawi International Kazakh-Turkish University", "Turkistan", "state"),
    # Karaganda
    ("Buketov Karaganda University", "Karaganda", "state"),
    ("Saginov Karaganda Technical University", "Karaganda", "state"),
    ("Karaganda Medical University", "Karaganda", "state"),
    ("Karaganda Economic University of Kazpotrebsoyuz", "Karaganda", "private"),
    ("Beisenov Karaganda Academy of the Ministry of Internal Affairs", "Karaganda", "state"),
    # Pavlodar
    ("Toraighyrov University", "Pavlodar", "state"),
    ("Margulan Pavlodar Pedagogical University", "Pavlodar", "state"),
    ("Innovative Eurasian University", "Pavlodar", "private"),
    # Semey
    ("Shakarim University", "Semey", "state"),
    ("Semey Medical University", "Semey", "state"),
    ("Kazakh Humanitarian Law Innovative University", "Semey", "private"),
    # Oskemen
    ("Serikbayev East Kazakhstan Technical University", "Oskemen", "state"),
    ("Amanzholov East Kazakhstan University", "Oskemen", "state"),
    ("Kazakh-American Free University", "Oskemen", "private"),
    # Aktobe
    ("Zhubanov Aktobe Regional University", "Aktobe", "state"),
    ("Ospanov West Kazakhstan Medical University", "Aktobe", "state"),
    ("Baishev University", "Aktobe", "private"),
    # Atyrau
    ("Utebayev Atyrau University of Oil and Gas", "Atyrau", "state"),
    ("Dosmukhamedov Atyrau University", "Atyrau", "state"),
    # Aktau
    ("Yessenov Caspian University of Technology and Engineering", "Aktau", "state"),
    # Oral
    ("Zhangir Khan West Kazakhstan Agrarian-Technical University", "Oral", "state"),
    ("Utemisov West Kazakhstan University", "Oral", "state"),
    # Kostanay
    ("Baitursynov Kostanay Regional University", "Kostanay", "state"),
    ("Dulatov Kostanay Engineering and Economics University", "Kostanay", "state"),
    # Kokshetau
    ("Ualikhanov Kokshetau University", "Kokshetau", "state"),
    ("Myrzakhmetov Kokshetau University", "Kokshetau", "state"),
    # Petropavl
    ("Kozybayev North Kazakhstan University", "Petropavl", "state"),
    # Taraz
    ("Dulati Taraz Regional University", "Taraz", "state"),
    ("Taraz Innovative-Humanitarian University", "Taraz", "private"),
    # Taldykorgan
    ("Zhansugurov Zhetysu University", "Taldykorgan", "state"),
    # Kyzylorda
    ("Korkyt Ata Kyzylorda University", "Kyzylorda", "state"),
    # Zhezkazgan
    ("Baikonurov Zhezkazgan University", "Zhezkazgan", "state"),
    # Rudny
    ("Rudny Industrial Institute", "Rudny", "state"),
]

# Used to create extra sample records so we reach 130
EXTRA_CITIES = [
    "Almaty", "Astana", "Shymkent", "Karaganda", "Pavlodar", "Semey",
    "Oskemen", "Aktobe", "Atyrau", "Aktau", "Oral", "Kostanay",
    "Kokshetau", "Petropavl", "Taraz", "Taldykorgan", "Kyzylorda", "Turkistan",
]
EXTRA_PATTERNS = [
    "{city} Institute of Technology",
    "{city} Humanitarian Institute",
    "{city} Academy of Economics",
    "{city} Medical Institute",
    "{city} Pedagogical Institute",
    "{city} Business School",
    "{city} Agricultural Institute",
    "{city} Polytechnic Institute",
]

LANGUAGE_SETS = [
    "Kazakh,Russian",
    "Kazakh,Russian,English",
    "Russian,English",
    "English",
    "Kazakh,Russian,English,Turkish",
]

PROGRAM_POOL = [
    ("Computer Science", "Technology"),
    ("Software Engineering", "Technology"),
    ("Information Systems", "Technology"),
    ("Data Science", "Technology"),
    ("Civil Engineering", "Engineering"),
    ("Mechanical Engineering", "Engineering"),
    ("Petroleum Engineering", "Engineering"),
    ("Business Administration", "Business"),
    ("Finance", "Business"),
    ("Marketing", "Business"),
    ("Economics", "Business"),
    ("International Relations", "Social Sciences"),
    ("Law", "Law"),
    ("Medicine", "Medicine"),
    ("Pharmacy", "Medicine"),
    ("Education", "Education"),
    ("English Philology", "Humanities"),
    ("Journalism", "Humanities"),
    ("Architecture", "Arts & Design"),
    ("Agronomy", "Agriculture"),
]

TARGET_COUNT = 130


class Command(BaseCommand):
    help = "Fill the database with sample universities and programs"

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Delete all universities and programs first",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if options["reset"]:
            University.objects.all().delete()
            self.stdout.write("Old universities deleted.")

        if University.objects.exists():
            self.stdout.write(
                self.style.WARNING(
                    "Universities already exist. Use --reset to start again."
                )
            )
            return

        random.seed(42)  # same data every time

        rows = [(name, city, utype, True) for name, city, utype in REAL_UNIVERSITIES]
        used_names = {name for name, _, _, _ in rows}

        # Add sample records until we reach the target
        while len(rows) < TARGET_COUNT:
            city = random.choice(EXTRA_CITIES)
            name = random.choice(EXTRA_PATTERNS).format(city=city)
            if name in used_names:
                continue
            used_names.add(name)
            rows.append((name, city, random.choice(["state", "private"]), False))

        program_count = 0
        for name, city, utype, is_real in rows:
            if utype == "national":
                tuition = random.randint(2000, 5000)
                students = random.randint(5000, 25000)
                founded = random.randint(1928, 1995)
            elif utype == "state":
                tuition = random.randint(1500, 4000)
                students = random.randint(2000, 15000)
                founded = random.randint(1930, 2005)
            else:
                tuition = random.randint(3500, 9000)
                students = random.randint(500, 8000)
                founded = random.randint(1990, 2016)

            languages = random.choice(LANGUAGE_SETS)
            if is_real:
                description = (
                    f"{name} is a {utype} university in {city}, Kazakhstan. "
                    "Founding year, tuition and student numbers are approximate."
                )
            else:
                description = (
                    f"{name} is a {utype} higher education institution in {city}, "
                    "Kazakhstan. Sample record."
                )

            university = University.objects.create(
                name=name,
                city=city,
                type=utype,
                founded_year=founded,
                languages=languages,
                tuition_per_year=tuition,
                has_dormitory=random.random() < 0.7,
                has_scholarships=random.random() < 0.6,
                students_count=students,
                website="",
                description=description,
                rank=rank_for(name),
            )

            language_options = languages.split(",")
            for prog_name, field in random.sample(PROGRAM_POOL, random.randint(3, 6)):
                degree = "bachelor" if random.random() < 0.7 else "master"
                Program.objects.create(
                    university=university,
                    name=prog_name,
                    degree_level=degree,
                    field_of_study=field,
                    language=random.choice(language_options),
                    duration_years=4 if degree == "bachelor" else 2,
                )
                program_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Done! Created {len(rows)} universities and {program_count} programs."
            )
        )