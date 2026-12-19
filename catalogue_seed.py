from __future__ import annotations

# Official Arasu Maligai product catalogue (143 products across 9 categories).
# Format: (category_id, name_en, tanglish_name, name_ta, base_quantity, base_unit, pricing_type, base_price)
OFFICIAL_CATALOGUE = [
    # 1. Pooja Items (பூஜை பொருட்கள்)
    ("pooja-items", "Turmeric Powder", "Manjal Thool", "மஞ்சள் தூள்", 50, "g", "weight", 15),
    ("pooja-items", "Red Kumkum", "Sivappu", "சிவப்பு", 50, "g", "weight", 10),
    ("pooja-items", "Kumkum", "Kungumam", "குங்குமம்", 50, "g", "weight", 10),
    ("pooja-items", "Sacred Ash", "Vibuthi", "விபூதி", 50, "g", "weight", 10),
    ("pooja-items", "Rose Water", "Panneer", "பன்னீர்", 1, "L", "volume", 30),
    ("pooja-items", "Sesame Oil", "Nallennai", "நல்லெண்ணெய்", 100, "ml", "volume", 40),
    ("pooja-items", "Ghee", "Nei", "நெய்", 50, "g", "weight", 50),
    ("pooja-items", "Mustard", "Kadugu", "கடுகு", 50, "g", "weight", 12),

    # 2. Cooking Oils (சமையல் எண்ணெய்)
    ("cooking-oils", "SVS Sunflower Oil", "SVS S.F Oil", "SVS சூரியகாந்தி எண்ணெய்", 1, "L", "volume", 190),
    ("cooking-oils", "Gold Winner Sunflower Oil", "Gold Winner S.F Oil", "கோல்டு வின்னர் எண்ணெய்", 1, "L", "volume", 190),
    ("cooking-oils", "Mami Gold Sunflower Oil", "Mami Gold S.F Oil", "மாமி கோல்டு எண்ணெய்", 1, "L", "volume", 175),

    # 3. Rice Varieties (அரிசி வகைகள்)
    ("rice-varieties", "Ponmayil Rice", "Ponmayil Arisi", "பொன்மயில் அரிசி", 1, "bag", "bulk", 2100),
    ("rice-varieties", "Ponmayil Rice", "Ponmayil Arisi", "பொன்மயில் அரிசி", 1, "kg", "weight", 80),
    ("rice-varieties", "Basmati Rice (Loose)", "Basmathi Arisi", "பாஸ்மதி அரிசி (Loose)", 1, "kg", "weight", None),
    ("rice-varieties", "Idhayam Basmati Rice", "Idhayam Basmathi Arisi", "இதயம் பாஸ்மதி அரிசி", 1, "kg", "weight", None),
    ("rice-varieties", "24 Carat Rice", "24 Carat Arisi", "24 கேரட் அரிசி", 1, "bag", "bulk", None),
    ("rice-varieties", "Seeraga Samba Rice (Loose)", "Seeraga Samba Arisi", "சீரக சம்பா அரிசி (Loose)", 1, "kg", "weight", None),
    ("rice-varieties", "Seeraga Samba Rice (Packet)", "Seeraga Samba Arisi", "சீரக சம்பா அரிசி (Packet)", 1, "kg", "weight", None),
    ("rice-varieties", "Idly Rice (Loose)", "Idly Arisi", "இட்லி அரிசி (Loose)", 1, "kg", "weight", None),
    ("rice-varieties", "Idly Rice (Packet)", "Idly Arisi", "இட்லி அரிசி (Packet)", 1, "kg", "weight", None),
    ("rice-varieties", "Idly Rice Bag", "Idly Arisi Bag", "இட்லி அரிசி மூட்டை", 1, "bag", "bulk", None),

    # 4. Spices & Groceries (மளிகைப் பொருட்கள்)
    ("spices-groceries", "Roasted Gram", "Varukadalai", "வறுகடலை", 1, "kg", "weight", None),
    ("spices-groceries", "Black Pepper", "Milagu", "மிளகு", 50, "g", "weight", None),
    ("spices-groceries", "Cumin Seeds", "Seeragam", "சீரகம்", 50, "g", "weight", None),
    ("spices-groceries", "Fennel Seeds", "Perunjeeragam", "பெருஞ்சீரகம்", 50, "g", "weight", None),
    ("spices-groceries", "Fenugreek", "Vendhayam", "வெந்தயம்", 50, "g", "weight", None),
    ("spices-groceries", "Turmeric", "Manjal", "மஞ்சள்", 50, "g", "weight", None),
    ("spices-groceries", "Asafoetida", "Perungayam", "பெருங்காயம்", 50, "g", "weight", None),
    ("spices-groceries", "Kasturi Turmeric", "Kulimanjal", "குளிமஞ்சள்", 50, "g", "weight", None),
    ("spices-groceries", "Finger Turmeric", "Virali Manjal", "விரலி மஞ்சள்", 50, "g", "weight", None),
    ("spices-groceries", "Kesari Powder", "Kesari Powder", "கேசரி பவுடர்", 1, "sachet", "fixed", 2),
    ("spices-groceries", "Roasted Malladai", "Varutha Malladai", "வறுத்த மல்லடை", 50, "g", "weight", 10),

    # 5. Shampoo & Personal Care (தனிப்பட்ட பராமரிப்பு)
    ("shampoo-personal-care", "Clinic Plus Shampoo", "Clinic Plus Shampoo", "கிளினிக் பிளஸ் ஷாம்பு", 1, "sachet", "fixed", 14),
    ("shampoo-personal-care", "All Clear Shampoo", "All Clear Shampoo", "ஆல் கிளியர் ஷாம்பு", 1, "sachet", "fixed", 28),
    ("shampoo-personal-care", "Karthika Shikakai", "Karthika Seeyakkai", "கார்த்திகா சீயக்காய்", 1, "sachet", "fixed", 36),
    ("shampoo-personal-care", "Meera Shikakai", "Meera Seeyakkai", "மீரா சீயக்காய்", 1, "sachet", "fixed", None),

    # 6. Animal Feed & Bran (கால்நடை தீவனம்)
    ("animal-feed-bran", "Wheat Bran", "Gothumai Thavudu", "கோதுமை தவிடு", 1, "kg", "weight", 35),
    ("animal-feed-bran", "Wheat Bran", "Gothumai Thavudu", "கோதுமை தவிடு", 1, "bag", "bulk", None),
    ("animal-feed-bran", "Rice Bran", "Arisi Thavudu", "அரிசி தவிடு", 1, "kg", "weight", 20),
    ("animal-feed-bran", "Rice Bran", "Arisi Thavudu", "அரிசி தவிடு", 1, "bag", "bulk", None),
    ("animal-feed-bran", "Mixed Cattle Feed", "Kalappu Theevanam", "கலப்பு தீவனம்", 1, "kg", "weight", 30),
    ("animal-feed-bran", "Mixed Cattle Feed", "Kalappu Theevanam", "கலப்பு தீவனம்", 1, "bag", "bulk", None),
    ("animal-feed-bran", "Groundnut Cake", "Kadalai Punnakku", "கடலைப் புண்ணாக்கு", 1, "bag", "bulk", None),
    ("animal-feed-bran", "Groundnut Cake", "Kadalai Punnakku", "கடலைப் புண்ணாக்கு", 1, "kg", "weight", None),
    ("animal-feed-bran", "Pigeon Pea Cake", "Thuvaram Punnakku", "துவரம் புண்ணாக்கு", 1, "bag", "bulk", None),
    ("animal-feed-bran", "Pigeon Pea Cake", "Thuvaram Punnakku", "துவரம் புண்ணாக்கு", 1, "kg", "weight", None),
    ("animal-feed-bran", "Green Gram Cake", "Pachai Punnakku", "பச்சைப் புண்ணாக்கு", 1, "bag", "bulk", None),
    ("animal-feed-bran", "Green Gram Cake", "Pachai Punnakku", "பச்சைப் புண்ணாக்கு", 1, "kg", "weight", None),
    ("animal-feed-bran", "Urad Dal Cake", "Ulundhu Punnakku", "உளுந்துப் புண்ணாக்கு", 1, "bag", "bulk", None),
    ("animal-feed-bran", "Urad Dal Cake", "Ulundhu Punnakku", "உளுந்துப் புண்ணாக்கு", 1, "kg", "weight", None),
    ("animal-feed-bran", "Tapioca Flour", "Maravalli Maavu", "மரவள்ளி மாவு", 1, "bag", "bulk", None),
    ("animal-feed-bran", "Tapioca Flour", "Maravalli Maavu", "மரவள்ளி மாவு", 1, "kg", "weight", None),

    # 7. Cleaning Products (சுத்தம் செய்யும் பொருட்கள்)
    ("cleaning-products", "Phenyl", "Phenyl", "பெனாயில்", 1, "bottle", "fixed", None),
    ("cleaning-products", "Soap Oil", "Soap Oil", "சோப் ஆயில்", 1, "bottle", "fixed", None),
    ("cleaning-products", "Acid", "Acid", "ஆசிட்", 1, "bottle", "fixed", None),

    # 8. Vegetables (காய்கறிகள்)
    ("vegetables", "Carrot", "Carrot", "கேரட்", 1, "kg", "weight", None),
    ("vegetables", "Beans", "Beans", "பீன்ஸ்", 1, "kg", "weight", None),
    ("vegetables", "Tomato", "Thakkali", "தக்காளி", 1, "kg", "weight", None),
    ("vegetables", "Onion", "Vengayam", "வெங்காயம்", 1, "kg", "weight", None),
    ("vegetables", "Shallots / Small Onion", "Chinna Vengayam", "சின்ன வெங்காயம்", 1, "kg", "weight", None),
    ("vegetables", "Beetroot", "Beetroot", "பீட்ரூட்", 1, "kg", "weight", None),
    ("vegetables", "Chow Chow", "Chow Chow", "சௌசௌ", 1, "kg", "weight", None),
    ("vegetables", "Radish", "Mullangi", "முள்ளங்கி", 1, "kg", "weight", None),
    ("vegetables", "Green Chilli", "Pachai Milagai", "பச்சை மிளகாய்", 1, "kg", "weight", None),
    ("vegetables", "Ginger", "Inji", "இஞ்சி", 1, "kg", "weight", None),
    ("vegetables", "Brinjal", "Kathirikai", "கத்தரிக்காய்", 1, "kg", "weight", None),
    ("vegetables", "Potato", "Urulai", "உருளைக்கிழங்கு", 1, "kg", "weight", None),
    ("vegetables", "White Pumpkin", "Vellai Poosanikai", "வெள்ளைப் பூசணிக்காய்", 1, "kg", "weight", None),
    ("vegetables", "Broad Beans", "Avarai", "அவரை", 1, "kg", "weight", None),
    ("vegetables", "Red Broad Beans", "Kemp Avarai", "கெம்பு அவரை", 1, "kg", "weight", None),
    ("vegetables", "Yam", "Karunai", "கருணைக்கிழங்கு", 1, "kg", "weight", None),

    # 9. Added Catalogue Items (Dals, Oils, Flours, Dry Fruits, Spices, Millets & Others)
    # Dals, Grams & Peas
    ("spices-groceries", "Toor dal", "Thuvaram Paruppu", "துவரம் பருப்பு", 1, "kg", "weight", None),
    ("spices-groceries", "Channa dal", "Kadalai Paruppu", "கடலை பருப்பு", 1, "kg", "weight", None),
    ("spices-groceries", "Green gram full", "Pachai Payaru", "பாசிப்பயறு", 1, "kg", "weight", None),
    ("spices-groceries", "Green gram half", "Udaitha Paasi Paruppu", "உடைத்த பாசிப்பருப்பு", 1, "kg", "weight", None),
    ("spices-groceries", "Black urad dal", "Karuppu Ulundhu", "கருப்பு உளுந்து", 1, "kg", "weight", None),
    ("spices-groceries", "White urad dal", "Vellai Ulundhu", "வெள்ளை உளுந்து", 1, "kg", "weight", None),
    ("spices-groceries", "Groundnut", "Nilakadalai", "நிலக்கடலை", 1, "kg", "weight", None),
    ("spices-groceries", "White chickpeas (Big)", "Vellai Kondakadalai (Perusu)", "வெள்ளை கொண்டைக்கடலை (பெரியது)", 1, "kg", "weight", None),
    ("spices-groceries", "White chickpeas (Small)", "Vellai Kondakadalai (Siru)", "வெள்ளை கொண்டைக்கடலை (சிறியது)", 1, "kg", "weight", None),
    ("spices-groceries", "Black chickpeas", "Karuppu Kondakadalai", "கருப்பு கொண்டைக்கடலை", 1, "kg", "weight", None),
    ("spices-groceries", "Green peas", "Pachai Pattani", "பச்சை பட்டாணி", 1, "kg", "weight", None),
    ("spices-groceries", "White peas", "Vellai Pattani", "வெள்ளை பட்டாணி", 1, "kg", "weight", None),

    # Egg & Dairy (Others)
    ("others", "Egg tray", "Muttai Thattu", "முட்டை தட்டு", 1, "piece", "fixed", None),

    # Cooking Oils
    ("cooking-oils", "S.V.S Groundnut oil - 1L (Bottle)", "S.V.S Kadalai Ennai (Bottle)", "S.V.S கடலை எண்ணெய் (பாட்டில்)", 1, "L", "volume", None),
    ("cooking-oils", "S.V.S Groundnut oil - 1L (Packet)", "S.V.S Kadalai Ennai (Packet)", "S.V.S கடலை எண்ணெய் (பாக்கெட்)", 1, "L", "volume", None),
    ("cooking-oils", "Mr.Gold Groundnut oil - 1L", "Mr.Gold Kadalai Ennai", "மிஸ்டர் கோல்டு கடலை எண்ணெய்", 1, "L", "volume", None),
    ("cooking-oils", "Mr.Gold Sunflower oil - 1L", "Mr.Gold Sooriyakanthi Ennai", "மிஸ்டர் கோல்டு சூரியகாந்தி எண்ணெய்", 1, "L", "volume", None),
    ("cooking-oils", "Sunflower oil - 1L (Packet)", "Sooriyakanthi Ennai (Packet)", "சூரியகாந்தி எண்ணெய் (பாக்கெட்)", 1, "L", "volume", None),
    ("cooking-oils", "Palm oil - 1L", "Pamayil", "பாமாயில்", 1, "L", "volume", None),

    # Deepam Oils (Pooja Items)
    ("pooja-items", "Maha Deepam Deepam oil (Packet)", "Maha Deepam Ennai (Packet)", "மகா தீபம் தீப எண்ணெய் (பாக்கெட்)", 1, "packet", "fixed", None),
    ("pooja-items", "Maha Deepam Deepam oil (Bottle)", "Maha Deepam Ennai (Bottle)", "மகா தீபம் தீப எண்ணெய் (பாட்டில்)", 1, "bottle", "fixed", None),
    ("pooja-items", "Nakshatra Deepam oil (Packet)", "Nakshatra Deepam Ennai (Packet)", "நக்ஷத்திரா தீப எண்ணெய் (பாக்கெட்)", 1, "packet", "fixed", None),
    ("pooja-items", "Nakshatra Deepam oil (Bottle)", "Nakshatra Deepam Ennai (Bottle)", "நக்ஷத்திரா தீப எண்ணெய் (பாட்டில்)", 1, "bottle", "fixed", None),

    # Coconut Oil
    ("cooking-oils", "Coconut oil (Packet)", "Thengai Ennai (Packet)", "தேங்காய் எண்ணெய் (பாக்கெட்)", 1, "packet", "fixed", None),
    ("cooking-oils", "Coconut oil (Bottle)", "Thengai Ennai (Bottle)", "தேங்காய் எண்ணெய் (பாட்டில்)", 1, "bottle", "fixed", None),

    # Aval Varieties
    ("spices-groceries", "Lase Aval", "Mellisaana Aval", "மெல்லிய அவல்", 1, "kg", "weight", None),
    ("spices-groceries", "Red Aval", "Sivappu Aval", "சிவப்பு அவல்", 1, "kg", "weight", None),
    ("spices-groceries", "Ketti Aval", "Ketti Aval", "கெட்டி அவல்", 1, "kg", "weight", None),

    # Flours & Mixes
    ("spices-groceries", "Maida (Loose)", "Maida (Loose)", "மைதா (திறந்தது)", 1, "kg", "weight", None),
    ("spices-groceries", "Surya Maida (Loose)", "Surya Maida", "சூர்யா மைதா", 1, "kg", "weight", None),
    ("spices-groceries", "Maida (Packet)", "Maida (Packet)", "மைதா (பாக்கெட்)", 1, "packet", "fixed", None),
    ("spices-groceries", "Atta (Loose)", "Gothumai Maavu", "கோதுமை மாவு", 1, "kg", "weight", None),
    ("spices-groceries", "Ashirvad Atta (Packet)", "Aashirvaad Atta", "ஆஷிர்வாத் கோதுமை மாவு", 1, "packet", "fixed", None),
    ("spices-groceries", "Plisbury Atta (Packet)", "Pillsbury Atta", "பில்ஸ்பரி கோதுமை மாவு", 1, "packet", "fixed", None),
    ("spices-groceries", "Mr.Gold Atta (Packet)", "Mr.Gold Atta", "மிஸ்டர் கோல்டு கோதுமை மாவு", 1, "packet", "fixed", None),
    ("spices-groceries", "Rice flour (Packet)", "Arisi Maavu", "அரிசி மாவு", 1, "packet", "fixed", None),
    ("spices-groceries", "Gram flour (Packet)", "Kadalai Maavu", "கடலை மாவு", 1, "packet", "fixed", None),
    ("spices-groceries", "Corn flour (Packet)", "Sola Maavu", "சோள மாவு", 1, "packet", "fixed", None),
    ("spices-groceries", "Aachi Bajji Bonda Mix", "Aachi Bajji Bonda Mix", "ஆச்சி பஜ்ஜி போண்டா மிக்ஸ்", 1, "packet", "fixed", None),
    ("spices-groceries", "Sakthi Bajji Bonda Mix", "Sakthi Bajji Bonda Mix", "சக்தி பஜ்ஜி போண்டா மிக்ஸ்", 1, "packet", "fixed", None),
    ("spices-groceries", "Madha Bajji Bonda Mix", "Madha Bajji Bonda Mix", "மாதா பஜ்ஜி போண்டா மிக்ஸ்", 1, "packet", "fixed", None),

    # Roasted Snacks & Peas
    ("spices-groceries", "Upu kadalai", "Uppu Kadalai", "உப்புக் கடலை", 1, "kg", "weight", None),
    ("spices-groceries", "Yellow Pattani", "Manjal Pattani", "மஞ்சள் பட்டாணி", 1, "kg", "weight", None),
    ("spices-groceries", "Kara pattani", "Kaara Pattani", "கார பட்டாணி", 1, "kg", "weight", None),

    # Dry Fruits & Seeds
    ("spices-groceries", "Badam", "Badham", "பாதாம்", 50, "g", "weight", None),
    ("spices-groceries", "Pista", "Pistha", "பிஸ்தா", 50, "g", "weight", None),
    ("spices-groceries", "Cashew", "Mundhiri", "முந்திரி", 50, "g", "weight", None),
    ("spices-groceries", "Elachi", "Elakkai", "ஏலக்காய்", 50, "g", "weight", None),
    ("spices-groceries", "Dry grapes", "Ularntha Thiratchai", "உலர் திராட்சை", 50, "g", "weight", None),
    ("spices-groceries", "Dry grapes (Black)", "Karuppu Thiratchai", "கருப்பு உலர் திராட்சை", 50, "g", "weight", None),
    ("spices-groceries", "Sabja seed", "Sabja Vidhai", "சப்ஜா விதை", 50, "g", "weight", None),
    ("spices-groceries", "Badam pisen", "Badham Pisin", "பாதாம் பிசின்", 50, "g", "weight", None),
    ("spices-groceries", "Albakota pazham", "Alpakoda Pazham", "அல்புகாரா பழம்", 50, "g", "weight", None),

    # Dairy
    ("others", "Milk", "Paal", "பால்", 1, "packet", "fixed", None),
    ("others", "Curd", "Thayir", "தயிர்", 1, "packet", "fixed", None),

    # Cleaning Supplies
    ("cleaning-products", "Round Broomstick", "Vatta Thudaippam", "வட்ட துடைப்பம்", 1, "piece", "fixed", None),
    ("cleaning-products", "Flat Broomstick", "Neela Thudaippam", "நீளமான துடைப்பம்", 1, "piece", "fixed", None),

    # Whole Spices
    ("spices-groceries", "Kerambu", "Kirambu", "கிராம்பு", 50, "g", "weight", None),
    ("spices-groceries", "Lavagam", "Lavangam", "லவங்கம்", 50, "g", "weight", None),
    ("spices-groceries", "Briyani leaf", "Biriyani Ilai", "பிரியாணி இலை", 50, "g", "weight", None),
    ("spices-groceries", "Star anies", "Annasi Poo", "அன்னாசிப்பூ", 50, "g", "weight", None),
    ("spices-groceries", "Patti", "Pattai", "பட்டை", 50, "g", "weight", None),
    ("spices-groceries", "Kal pase", "Kalpasi", "கல்பாசி", 50, "g", "weight", None),
    ("spices-groceries", "Karu seeragam", "Karunjeeragam", "கருஞ்சீரகம்", 50, "g", "weight", None),
    ("spices-groceries", "Suku", "Sukku", "சுக்கு", 50, "g", "weight", None),

    # Rava & Millets
    ("spices-groceries", "Rava", "Ravai", "ரவை", 1, "kg", "weight", None),
    ("spices-groceries", "Wheat rava", "Gothumai Ravai", "கோதுமை ரவை", 1, "kg", "weight", None),
    ("spices-groceries", "Ragi flour", "Kelvaragu Maavu", "கேழ்வரகு மாவு", 1, "kg", "weight", None),
    ("spices-groceries", "Ragi", "Kelvaragu", "கேழ்வரகு", 1, "kg", "weight", None),
    ("spices-groceries", "Pearl millet", "Kambu", "கம்பு", 1, "kg", "weight", None),
    ("spices-groceries", "Blunt staff", "Kuthiraivali", "குதிரைவாலி", 1, "kg", "weight", None),
    ("spices-groceries", "Foxtail millet", "Thinai", "தினை", 1, "kg", "weight", None),
]


def build_seed_products(stamp: str) -> list[dict]:
    items = []
    for idx, (cat_id, name_en, tanglish, name_ta, base_qty, base_unit, ptype, base_price) in enumerate(
        OFFICIAL_CATALOGUE, 1
    ):
        items.append(
            {
                "id": f"prod_{idx:03}",
                "name_en": name_en,
                "tanglish_name": tanglish,
                "name_ta": name_ta,
                "category_id": cat_id,
                "pricing_type": ptype,
                "base_quantity": base_qty,
                "base_unit": base_unit,
                "base_price": base_price,
                "bag_weight": None,
                "active": True,
                "created_at": stamp,
                "updated_at": stamp,
                "history": [],
            }
        )
    return items
