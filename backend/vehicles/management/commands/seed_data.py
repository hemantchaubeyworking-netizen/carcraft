import random
from datetime import timedelta, date
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from vehicles.models import Vehicle, VehicleColor, VehicleImage
from services.models import Service, ServiceBooking
from parts.models import Part
from appointments.models import Appointment
from orders.models import Order

User = get_user_model()

class Command(BaseCommand):
    help = 'Seed realistic Indian automotive database records for CarCraft'

    def handle(self, *args, **kwargs):
        self.stdout.write("Starting CarCraft realistic data seeding...")

        # 1. Create Admin / Dealer account
        admin_user, created = User.objects.get_or_create(
            email='admin@carcraft.com',
            defaults={
                'username': 'admin_carcraft',
                'first_name': 'CarCraft',
                'last_name': 'Dealer',
                'role': 'admin_dealer',
                'phone': '+91 98765 43210',
                'city': 'Mumbai',
                'address': 'CarCraft Flagship Hub, Bandra West, Mumbai',
                'is_staff': True,
                'is_superuser': True,
            }
        )
        if created:
            admin_user.set_password('admin123')
            admin_user.save()
            self.stdout.write(self.style.SUCCESS("Created Admin/Dealer: admin@carcraft.com / admin123"))
        else:
            admin_user.role = 'admin_dealer'
            admin_user.set_password('admin123')
            admin_user.save()

        # 2. Create Primary Customer account
        customer_user, created = User.objects.get_or_create(
            email='customer@carcraft.com',
            defaults={
                'username': 'customer_demo',
                'first_name': 'Rahul',
                'last_name': 'Sharma',
                'role': 'customer',
                'phone': '+91 98234 56789',
                'city': 'Delhi NCR',
                'address': 'Flat 402, Green Glen Heights, Gurgaon',
            }
        )
        if created:
            customer_user.set_password('customer123')
            customer_user.save()
            self.stdout.write(self.style.SUCCESS("Created Customer: customer@carcraft.com / customer123"))

        # Extra realistic customers
        other_customers_data = [
            {"email": "priya.patel@gmail.com", "name": "Priya Patel", "city": "Ahmedabad", "phone": "+91 99123 45678"},
            {"email": "amit.verma@outlook.com", "name": "Amit Verma", "city": "Bengaluru", "phone": "+91 97456 12389"},
            {"email": "rajesh.nair@yahoo.com", "name": "Rajesh Nair", "city": "Kochi", "phone": "+91 94455 66778"},
            {"email": "ananya.sen@gmail.com", "name": "Ananya Sen", "city": "Kolkata", "phone": "+91 98310 99887"},
        ]
        customers = [customer_user]
        for cdata in other_customers_data:
            c_first, c_last = cdata["name"].split(" ", 1)
            u, c_created = User.objects.get_or_create(
                email=cdata["email"],
                defaults={
                    "username": cdata["email"].split("@")[0],
                    "first_name": c_first,
                    "last_name": c_last,
                    "role": "customer",
                    "phone": cdata["phone"],
                    "city": cdata["city"],
                    "address": f"Residency Road, {cdata['city']}"
                }
            )
            if c_created:
                u.set_password("customer123")
                u.save()
            customers.append(u)

        # 3. Create Vehicles
        vehicles_data = [
            {
                "brand": "Toyota",
                "model": "Fortuner",
                "variant": "Legender 4x4",
                "year": 2026,
                "price": Decimal("4650000.00"),
                "fuel_type": "Diesel",
                "transmission": "Automatic",
                "body_type": "SUV",
                "mileage": "14.2 kmpl",
                "engine": "2755 cc, 201 bhp",
                "seating_capacity": 7,
                "description": "The definitive flagship luxury SUV in India. Aggressive catamaran-style front fascia, bi-beam LED headlights, JBL 11-speaker audio, and unyielding 4x4 capability.",
                "features": ["Catamaran Style Front Bumper", "Bi-Beam LED Headlamps", "Ventilated Leather Seats", "JBL 11-Speaker Audio", "Drive Modes (Eco, Normal, Sport)"],
                "stock_status": "In Stock",
                "is_featured": True,
                "images": {
                    "front": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
                    "side": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
                    "rear": "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1200&q=80"
                }
            },
            {
                "brand": "Mahindra",
                "model": "Thar Roxx",
                "variant": "AX7L 4WD",
                "year": 2026,
                "price": Decimal("2150000.00"),
                "fuel_type": "Diesel",
                "transmission": "Automatic",
                "body_type": "SUV",
                "mileage": "15.2 kmpl",
                "engine": "2184 cc mHawk, 172 bhp",
                "seating_capacity": 5,
                "description": "5-door icon designed for everyday comfort and boundless off-road dominance. Features Level 2 ADAS, panoramic Skyroof, and premium Harman Kardon acoustics.",
                "features": ["Panoramic Skyroof", "Harman Kardon Sound", "Level 2 ADAS", "Ventilated Front Seats", "Electronic Locking Differential"],
                "stock_status": "In Stock",
                "is_featured": True,
                "images": {
                    "front": "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80",
                    "side": "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80",
                    "rear": "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1200&q=80"
                }
            },
            {
                "brand": "Tata",
                "model": "Harrier",
                "variant": "Fearless+ Dark Edition",
                "year": 2026,
                "price": Decimal("2480000.00"),
                "fuel_type": "Diesel",
                "transmission": "Automatic",
                "body_type": "SUV",
                "mileage": "16.8 kmpl",
                "engine": "1956 cc Kryotec, 168 bhp",
                "seating_capacity": 5,
                "description": "Bold, muscular SUV built on the Land Rover-derived D8 OMEGA architecture with sinister Dark Edition styling, voice-assisted panoramic sunroof, and 12.3-inch touchscreen.",
                "features": ["12.3-inch Cinematic Display", "JBL Sound with Subwoofer", "Gesture Controlled Tailgate", "ADAS Level 2 Suite", "360-degree High Def Camera"],
                "stock_status": "In Stock",
                "is_featured": True,
                "images": {
                    "front": "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=80",
                    "side": "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
                    "rear": "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=1200&q=80"
                }
            },
            {
                "brand": "Hyundai",
                "model": "Creta",
                "variant": "SX(O) Turbo DCT",
                "year": 2026,
                "price": Decimal("1925000.00"),
                "fuel_type": "Petrol",
                "transmission": "Automatic",
                "body_type": "SUV",
                "mileage": "18.4 kmpl",
                "engine": "1482 cc Turbo GDi, 158 bhp",
                "seating_capacity": 5,
                "description": "India's undisputed mid-size SUV leader. Features seamless dual 10.25-inch connected screens, Bose premium 8-speaker audio, and Bluelink connected vehicle technology.",
                "features": ["Dual 10.25-inch Curved Displays", "Bose 8-Speaker Audio", "Bluelink Connected Car", "Panoramic Sunroof", "Paddle Shifters"],
                "stock_status": "In Stock",
                "is_featured": True,
                "images": {
                    "front": "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80",
                    "side": "https://images.unsplash.com/photo-1541348263662-e0c8de4259ba?auto=format&fit=crop&w=1200&q=80",
                    "rear": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
                }
            },
            {
                "brand": "Maruti Suzuki",
                "model": "Grand Vitara",
                "variant": "Alpha+ Strong Hybrid",
                "year": 2026,
                "price": Decimal("1995000.00"),
                "fuel_type": "Hybrid",
                "transmission": "Automatic",
                "body_type": "SUV",
                "mileage": "27.97 kmpl",
                "engine": "1490 cc Hybrid, 114 bhp",
                "seating_capacity": 5,
                "description": "Intelligent Electric Hybrid SUV with class-leading 27.97 kmpl fuel efficiency, EV mode silent driving, heads-up display, and panoramic sunroof.",
                "features": ["Intelligent Electric Hybrid", "Heads-Up Display (HUD)", "Wireless Phone Charger", "360 View Camera", "Ventilated Front Seats"],
                "stock_status": "In Stock",
                "is_featured": False,
                "images": {
                    "front": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
                    "side": "https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=1200&q=80",
                    "rear": "https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=1200&q=80"
                }
            },
            {
                "brand": "Mahindra",
                "model": "Scorpio-N",
                "variant": "Z8L 4x4",
                "year": 2026,
                "price": Decimal("2350000.00"),
                "fuel_type": "Diesel",
                "transmission": "Automatic",
                "body_type": "SUV",
                "mileage": "15.0 kmpl",
                "engine": "2198 cc mHawk, 172 bhp",
                "seating_capacity": 7,
                "description": "The Big Daddy of SUVs. Tough ladder-frame chassis, 4XPLOR terrain management, Sony 12-speaker immersive 3D sound, and commander seating stance.",
                "features": ["4XPLOR Intelligent 4WD", "Sony 12-Speaker 3D Audio", "Dual Zone Climate Control", "Wireless Android Auto & CarPlay", "Front Camera with Park Assist"],
                "stock_status": "In Stock",
                "is_featured": False,
                "images": {
                    "front": "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1200&q=80",
                    "side": "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80",
                    "rear": "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80"
                }
            },
            {
                "brand": "Tata",
                "model": "Nexon",
                "variant": "Fearless+ S",
                "year": 2026,
                "price": Decimal("1420000.00"),
                "fuel_type": "Petrol",
                "transmission": "Automatic",
                "body_type": "SUV",
                "mileage": "17.4 kmpl",
                "engine": "1199 cc Turbo, 118 bhp",
                "seating_capacity": 5,
                "description": "India's highest safety-rated compact SUV with 5-star Bharat NCAP rating, futuristic bi-functional LED sequential daytime running lights, and touch-based HVAC console.",
                "features": ["5-Star Bharat NCAP Safety", "Sequential LED DRLs", "10.25-inch Touchscreen", "Air Purifier with AQI Display", "Wireless Smartphone Integration"],
                "stock_status": "In Stock",
                "is_featured": False,
                "images": {
                    "front": "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=1200&q=80",
                    "side": "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=80",
                    "rear": "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80"
                }
            },
            {
                "brand": "Kia",
                "model": "Seltos",
                "variant": "X-Line Turbo",
                "year": 2026,
                "price": Decimal("2040000.00"),
                "fuel_type": "Petrol",
                "transmission": "Automatic",
                "body_type": "SUV",
                "mileage": "17.7 kmpl",
                "engine": "1482 cc Smartstream Turbo, 158 bhp",
                "seating_capacity": 5,
                "description": "Exclusive matte graphite styling, 18-inch crystal-cut alloys, dual panoramic display, and 17 autonomous Level 2 ADAS driver assistance features.",
                "features": ["Matte Graphite Finish", "Dual Panoramic 10.25-inch Screens", "Bose Premium 8-Speaker System", "Level 2 ADAS with 17 Features", "Smart Pure Air Purifier"],
                "stock_status": "In Stock",
                "is_featured": False,
                "images": {
                    "front": "https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=1200&q=80",
                    "side": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
                    "rear": "https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=1200&q=80"
                }
            },
            {
                "brand": "Honda",
                "model": "City",
                "variant": "ZX e:HEV Hybrid",
                "year": 2026,
                "price": Decimal("1630000.00"),
                "fuel_type": "Hybrid",
                "transmission": "Automatic",
                "body_type": "Sedan",
                "mileage": "27.13 kmpl",
                "engine": "1498 cc Atkinson Cycle, 124 bhp",
                "seating_capacity": 5,
                "description": "The benchmark executive sedan with self-charging two-motor hybrid powertrain, Honda Sensing ADAS, electric parking brake, and ultra-plush leather seating.",
                "features": ["Self-Charging Two-Motor Hybrid", "Honda Sensing ADAS Suite", "Electric Parking Brake with Auto Hold", "One-Touch Electric Sunroof", "LaneWatch Blind Spot Camera"],
                "stock_status": "In Stock",
                "is_featured": False,
                "images": {
                    "front": "https://images.unsplash.com/photo-1555353540-64580b51c258?auto=format&fit=crop&w=1200&q=80",
                    "side": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
                    "rear": "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80"
                }
            },
            {
                "brand": "BMW",
                "model": "3 Series",
                "variant": "M340i xDrive",
                "year": 2026,
                "price": Decimal("6250000.00"),
                "fuel_type": "Petrol",
                "transmission": "Automatic",
                "body_type": "Sedan",
                "mileage": "13.0 kmpl",
                "engine": "2998 cc TwinPower Turbo 6-cyl, 369 bhp",
                "seating_capacity": 5,
                "description": "Peak sports sedan exhilaration. TwinPower Turbo inline 6-cylinder powerplant propelling 0-100 km/h in 4.4 seconds with M Sport differential and xDrive all-wheel drive.",
                "features": ["TwinPower Turbo 6-Cylinder Engine", "0-100 km/h in 4.4s", "BMW Curved Display with OS 8.5", "Harman Kardon Surround Audio", "M Sport Suspension & Brakes"],
                "stock_status": "Low Stock",
                "is_featured": True,
                "images": {
                    "front": "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
                    "side": "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
                    "rear": "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=1200&q=80"
                }
            },
            {
                "brand": "Mercedes-Benz",
                "model": "C-Class",
                "variant": "C200 Avantgarde",
                "year": 2026,
                "price": Decimal("6400000.00"),
                "fuel_type": "Petrol",
                "transmission": "Automatic",
                "body_type": "Sedan",
                "mileage": "16.9 kmpl",
                "engine": "1496 cc Mild-Hybrid, 201 bhp",
                "seating_capacity": 5,
                "description": "Known as the baby S-Class with 11.9-inch portrait OLED central touchscreen, Burmester 3D sound system, 64-color ambient lighting, and EQ Boost hybrid assistance.",
                "features": ["11.9-inch Portrait OLED Central Display", "Burmester 3D Surround Sound", "64-Color Ambient Lighting", "EQ Boost Mild-Hybrid System", "Active Brake Assist with Radar"],
                "stock_status": "Sold",
                "is_featured": False,
                "images": {
                    "front": "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=80",
                    "side": "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1200&q=80",
                    "rear": "https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=1200&q=80"
                }
            },
            {
                "brand": "Tata",
                "model": "Punch.ev",
                "variant": "Empowered+ Long Range",
                "year": 2026,
                "price": Decimal("1390000.00"),
                "fuel_type": "Electric",
                "transmission": "Automatic",
                "body_type": "SUV",
                "mileage": "421 km range",
                "engine": "35 kWh Battery, 120 bhp",
                "seating_capacity": 5,
                "description": "Dedicated Acti.ev pure electric platform. Up to 421 km certified range with fast charging capability, ventilated seats, 360-degree camera, and smart digital shifter.",
                "features": ["Acti.ev Dedicated Architecture", "421 km Range per Charge", "50 kW DC Fast Charging Support", "Frunk (Front Trunk) Storage", "Paddle Shifters for Multi-Mode Regen"],
                "stock_status": "In Stock",
                "is_featured": False,
                "images": {
                    "front": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
                    "side": "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80",
                    "rear": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80"
                }
            }
        ]

        created_vehicles = []
        for vdata in vehicles_data:
            img_dict = vdata.pop("images")
            veh, created = Vehicle.objects.update_or_create(
                brand=vdata["brand"],
                model=vdata["model"],
                variant=vdata["variant"],
                defaults=vdata
            )
            created_vehicles.append(veh)

            # Colors for this vehicle
            colors_list = [
                {"name": "Obsidian Black", "hex": "#111827"},
                {"name": "Crimson Red", "hex": "#DC2626"},
                {"name": "Pearl White", "hex": "#F8FAFC"},
                {"name": "Silver Metallic", "hex": "#94A3B8"}
            ]

            # Clear old colors & images to ensure clean seed
            veh.colors.all().delete()
            veh.images.all().delete()

            # Create default views
            for vtype in ["front", "side", "rear"]:
                VehicleImage.objects.create(
                    vehicle=veh,
                    color=None,
                    view_type=vtype,
                    image_url=img_dict[vtype],
                    is_primary=(vtype == "front")
                )

            # Create color-linked views
            for c_info in colors_list:
                vcol = VehicleColor.objects.create(
                    vehicle=veh,
                    name=c_info["name"],
                    hex_code=c_info["hex"]
                )
                # Assign front, side, and rear view images for this color
                for vtype in ["front", "side", "rear"]:
                    VehicleImage.objects.create(
                        vehicle=veh,
                        color=vcol,
                        view_type=vtype,
                        image_url=img_dict[vtype],
                        is_primary=False
                    )

        self.stdout.write(self.style.SUCCESS(f"Seeded {len(created_vehicles)} vehicles with colors and 3-view images."))

        # 4. Create Services
        services_data = [
            {
                "name": "General Periodic Service",
                "description": "Complete 40-point vehicle inspection, engine oil change, oil filter replacement, fluid top-ups, battery check, and complimentary foam car wash.",
                "price": Decimal("3499.00"),
                "duration": "2 - 3 Hours",
                "image_url": "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=600&q=80"
            },
            {
                "name": "Engine Oil & Filter Service",
                "description": "Premium full synthetic engine oil change with OEM filter replacement for optimal combustion efficiency and engine longevity.",
                "price": Decimal("1899.00"),
                "duration": "1 Hour",
                "image_url": "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80"
            },
            {
                "name": "Comprehensive Brake System Overhaul",
                "description": "Brake pad inspection, rotor resurfacing/cleaning, brake caliper servicing, and high-performance DOT4 brake fluid replacement.",
                "price": Decimal("2299.00"),
                "duration": "2 Hours",
                "image_url": "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=600&q=80"
            },
            {
                "name": "Climate Control & AC Deep Cleaning",
                "description": "Evaporator coil deep sanitization, cabin air filter replacement, condenser cleaning, and R134a/R1234yf refrigerant recharge.",
                "price": Decimal("2799.00"),
                "duration": "2 Hours",
                "image_url": "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=600&q=80"
            },
            {
                "name": "3D Laser Wheel Alignment & Balancing",
                "description": "State-of-the-art computerized 3D laser alignment, dynamic alloy balancing, tire rotation, and tread wear profiling.",
                "price": Decimal("1199.00"),
                "duration": "1 Hour",
                "image_url": "https://images.unsplash.com/photo-1578844251758-2f71da64c96f?auto=format&fit=crop&w=600&q=80"
            },
            {
                "name": "Computerized Engine Diagnostics",
                "description": "Full OBD-II ECU scan, real-time sensor readout, fault code diagnosis, electrical harness check, and health report.",
                "price": Decimal("1499.00"),
                "duration": "1 Hour",
                "image_url": "https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=600&q=80"
            },
            {
                "name": "Deep Interior Detailing & Sanitization",
                "description": "Steam extraction shampooing of upholstery and carpets, leather conditioning, ozone anti-bacterial treatment, and glass polish.",
                "price": Decimal("1999.00"),
                "duration": "3 Hours",
                "image_url": "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=600&q=80"
            },
            {
                "name": "Ceramic Paint Protection Coating",
                "description": "9H hardness nano-ceramic coating with hydrophobic lotus effect, UV protection, mirror gloss shine, and 3-year warranty.",
                "price": Decimal("8999.00"),
                "duration": "5 Hours",
                "image_url": "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=600&q=80"
            }
        ]

        created_services = []
        for sdata in services_data:
            srv, _ = Service.objects.update_or_create(name=sdata["name"], defaults=sdata)
            created_services.append(srv)

        self.stdout.write(self.style.SUCCESS(f"Seeded {len(created_services)} services."))

        # 5. Create Spare Parts
        parts_data = [
            {
                "name": "Bosch Ultra High Flow Oil Filter",
                "brand": "Bosch",
                "category": "Engine",
                "price": Decimal("750.00"),
                "stock": 45,
                "part_number": "BSH-OF-9082",
                "compatibility": "Toyota, Mahindra, Hyundai, Tata (Multi-fit)",
                "description": "Premium micro-glass synthetic media captures 99% of engine wear particles down to 15 microns.",
                "image_url": "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80"
            },
            {
                "name": "Brembo Front Ceramic Brake Pads (Set)",
                "brand": "Brembo",
                "category": "Brakes",
                "price": Decimal("3800.00"),
                "stock": 28,
                "part_number": "BRM-BP-4412",
                "compatibility": "Tata Harrier, Mahindra Scorpio-N, Thar Roxx",
                "description": "Zero-fade ceramic friction formulation providing quiet braking, reduced rotor wear, and dust-free wheels.",
                "image_url": "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=600&q=80"
            },
            {
                "name": "K&N Performance High-Flow Air Filter",
                "brand": "K&N",
                "category": "Engine",
                "price": Decimal("4200.00"),
                "stock": 18,
                "part_number": "KN-AF-3329",
                "compatibility": "Toyota Fortuner, Hyundai Creta",
                "description": "Washable and reusable oiled cotton gauze filter engineered to boost horsepower and throttle acceleration.",
                "image_url": "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=600&q=80"
            },
            {
                "name": "Philips Ultinon Pro9000 LED Headlight Kit",
                "brand": "Philips",
                "category": "Electrical",
                "price": Decimal("7500.00"),
                "stock": 20,
                "part_number": "PHL-LED-H7",
                "compatibility": "Universal H7 / H4 / H11 Sockets",
                "description": "Up to 250% brighter pure white 5800K light beam for razor-sharp night driving visibility.",
                "image_url": "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=600&q=80"
            },
            {
                "name": "NGK Laser Iridium Spark Plugs (Pack of 4)",
                "brand": "NGK",
                "category": "Engine",
                "price": Decimal("2400.00"),
                "stock": 35,
                "part_number": "NGK-IR-7762",
                "compatibility": "Hyundai, Maruti Suzuki, Honda Petrol Engines",
                "description": "Laser-welded iridium center electrode tip ensures high durability and consistently powerful spark output.",
                "image_url": "https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=600&q=80"
            },
            {
                "name": "7D Custom Fitted Diamond Floor Mats",
                "brand": "CarCraft Signature",
                "category": "Accessories",
                "price": Decimal("4500.00"),
                "stock": 50,
                "part_number": "CC-MAT-7D-ALL",
                "compatibility": "All SUV & Sedan Models",
                "description": "Waterproof, all-weather high-raised border mats with anti-skid bottom and removable curly mat layer.",
                "image_url": "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=600&q=80"
            }
        ]

        created_parts = []
        for pdata in parts_data:
            prt, _ = Part.objects.update_or_create(part_number=pdata["part_number"], defaults=pdata)
            created_parts.append(prt)

        self.stdout.write(self.style.SUCCESS(f"Seeded {len(created_parts)} spare parts."))

        # 6. Seed Realistic Orders across the past 5 months for Power BI analytics
        now = timezone.now()
        Order.objects.all().delete()
        ServiceBooking.objects.all().delete()
        Appointment.objects.all().delete()

        # Generate orders across months
        for i in range(5, -1, -1):
            month_date = now - timedelta(days=i*30 + 10)
            
            # 2 to 4 vehicle orders per month
            num_veh_orders = 3 if i > 0 else 2
            for _ in range(num_veh_orders):
                cust = random.choice(customers)
                veh = random.choice(created_vehicles)
                o_date = month_date + timedelta(days=random.randint(1, 20))
                o = Order.objects.create(
                    customer=cust,
                    order_type='vehicle',
                    vehicle=veh,
                    amount=veh.price,
                    selected_color=random.choice(["Obsidian Black", "Crimson Red", "Pearl White"]),
                    delivery_name=cust.get_full_name() or cust.username,
                    delivery_phone=cust.phone or "+91 98765 00000",
                    delivery_address=cust.address or "DLF Phase 2",
                    city=cust.city or "New Delhi",
                    pincode="110001",
                    payment_status='Paid',
                    status=random.choice(['Confirmed', 'Processing', 'Completed']),
                    razorpay_order_id=f"order_{random.randint(10000000, 99999999)}",
                    razorpay_payment_id=f"pay_{random.randint(10000000, 99999999)}"
                )
                Order.objects.filter(id=o.id).update(created_at=o_date)

            # 3 to 6 service bookings per month
            num_srv = random.randint(4, 7)
            for _ in range(num_srv):
                cust = random.choice(customers)
                srv = random.choice(created_services)
                sb_date = month_date + timedelta(days=random.randint(1, 25))
                sb = ServiceBooking.objects.create(
                    customer=cust,
                    service=srv,
                    vehicle="Hyundai Creta 2024",
                    vehicle_number=f"DL 0{random.randint(1,9)} AB {random.randint(1000,9999)}",
                    booking_date=sb_date.date(),
                    booking_time=random.choice(["10:00 AM", "11:30 AM", "02:00 PM", "04:30 PM"]),
                    amount=srv.price,
                    payment_status='Paid',
                    booking_status=random.choice(['Confirmed', 'Completed']),
                    razorpay_order_id=f"order_{random.randint(10000000, 99999999)}",
                    razorpay_payment_id=f"pay_{random.randint(10000000, 99999999)}"
                )
                ServiceBooking.objects.filter(id=sb.id).update(created_at=sb_date)

        # 7. Seed Upcoming and Recent Test Drives (Appointments)
        test_drive_vehicles = created_vehicles[:6]
        today_date = date.today()

        # Upcoming test drives
        for day_offset in [1, 2, 3, 5, 7]:
            cust = random.choice(customers)
            veh = random.choice(test_drive_vehicles)
            Appointment.objects.create(
                customer=cust,
                vehicle=veh,
                name=cust.name or cust.username,
                phone=cust.phone or "+91 98111 22233",
                email=cust.email,
                appointment_date=today_date + timedelta(days=day_offset),
                appointment_time=random.choice(["10:30 AM", "12:00 PM", "03:00 PM", "05:00 PM"]),
                location=random.choice(["Showroom", "Home"]),
                address="CarCraft Flagship Experience Center",
                passengers=random.randint(1, 3),
                notes="Interested in financing and exchange options.",
                status='Confirmed'
            )

        # Upcoming service bookings
        for day_offset in [1, 3, 4, 6]:
            cust = random.choice(customers)
            srv = random.choice(created_services)
            ServiceBooking.objects.create(
                customer=cust,
                service=srv,
                vehicle="Toyota Fortuner 2024",
                vehicle_number="MH 02 CZ 8812",
                booking_date=today_date + timedelta(days=day_offset),
                booking_time="11:00 AM",
                amount=srv.price,
                payment_status='Paid',
                booking_status='Confirmed',
                razorpay_order_id=f"order_{random.randint(10000000, 99999999)}",
                razorpay_payment_id=f"pay_{random.randint(10000000, 99999999)}"
            )

        self.stdout.write(self.style.SUCCESS("Seeded real database orders, service bookings, and test drives for Power BI analytics."))
        self.stdout.write(self.style.SUCCESS("All CarCraft seed data successfully created!"))
