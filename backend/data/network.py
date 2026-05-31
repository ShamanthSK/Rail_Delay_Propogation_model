DISTRICTS = [
    "Bengaluru",
    "Mysuru",
    "Tumakuru",
    "Kolar",
    "Chikkaballapur",
    "Hassan",
    "Mandya",
    "Davanagere",
    "Chitradurga",
    "Shivamogga",
    "Hubballi",
    "Belagavi",
    "Ballari",
    "Kalaburagi",
    "Mangaluru",
]

RAIL_GRAPH = {
    "Bengaluru": ["Tumakuru", "Mysuru", "Hassan", "Kolar", "Chikkaballapur"],
    "Tumakuru": ["Chitradurga"],
    "Chitradurga": ["Davanagere"],
    "Davanagere": ["Hubballi", "Shivamogga"],
    "Hubballi": ["Belagavi", "Ballari"],
    "Ballari": ["Kalaburagi"],
    "Mandya": ["Mysuru"],
    "Hassan": ["Mangaluru"],
}

BUS_EDGES = [
    ("Mysuru", "Mangaluru"),
    ("Hubballi", "Shivamogga"),
    ("Kalaburagi", "Belagavi"),
    ("Kolar", "Tumakuru"),
    ("Chikkaballapur", "Bengaluru"),
]

ROUTES = {
    "R1": ["Bengaluru", "Tumakuru", "Chitradurga", "Davanagere", "Hubballi", "Belagavi"],
    "R2": ["Bengaluru", "Mandya", "Mysuru"],
    "R3": ["Bengaluru", "Hassan", "Mangaluru"],
    "R4": ["Kalaburagi", "Ballari", "Hubballi"],
    "R5": ["Davanagere", "Shivamogga"],
}

DISTRICT_COORDS = {
    "Bengaluru": (12.9716, 77.5946),
    "Mysuru": (12.2958, 76.6394),
    "Tumakuru": (13.3409, 77.1010),
    "Kolar": (13.1377, 78.1299),
    "Chikkaballapur": (13.4356, 77.7315),
    "Hassan": (13.0072, 76.0963),
    "Mandya": (12.5218, 76.8951),
    "Davanagere": (14.4663, 75.9238),
    "Chitradurga": (14.2306, 76.3980),
    "Shivamogga": (13.9299, 75.5681),
    "Hubballi": (15.3647, 75.1240),
    "Belagavi": (15.8497, 74.4977),
    "Ballari": (15.1394, 76.9214),
    "Kalaburagi": (17.3297, 76.8343),
    "Mangaluru": (12.9141, 74.8560),
}
