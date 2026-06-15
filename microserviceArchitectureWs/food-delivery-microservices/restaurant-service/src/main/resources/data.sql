-- =============================================
-- Restaurant Service - Sample Data Insert Script
-- =============================================

-- =============================================
-- RESTAURANTS
-- =============================================

INSERT IGNORE INTO restaurants (id, name, description, address, phone, cuisine, rating, is_open, image_url) VALUES
(1, 'Mario''s Pizza', 'Authentic Italian pizza with fresh ingredients', '123 Main Street, Downtown', '555-0101', 'Italian', 4.5, 1, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400');

INSERT IGNORE INTO restaurants (id, name, description, address, phone, cuisine, rating, is_open, image_url) VALUES
(2, 'Burger Barn', 'Juicy handcrafted burgers made to order', '456 Oak Avenue, Midtown', '555-0102', 'American', 4.3, 1, 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400');

INSERT IGNORE INTO restaurants (id, name, description, address, phone, cuisine, rating, is_open, image_url) VALUES
(3, 'Tokyo Sushi', 'Fresh sushi and Japanese cuisine', '789 Cherry Lane, Eastside', '555-0103', 'Japanese', 4.7, 1, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400');

INSERT IGNORE INTO restaurants (id, name, description, address, phone, cuisine, rating, is_open, image_url) VALUES
(4, 'Spice Garden', 'Authentic Indian flavors and aromatic spices', '321 Maple Drive, Westside', '555-0104', 'Indian', 4.4, 1, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400');

INSERT IGNORE INTO restaurants (id, name, description, address, phone, cuisine, rating, is_open, image_url) VALUES
(5, 'Golden Dragon', 'Traditional Chinese dishes with modern twist', '654 Pine Street, Chinatown', '555-0105', 'Chinese', 4.2, 1, 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400');

INSERT IGNORE INTO restaurants (id, name, description, address, phone, cuisine, rating, is_open, image_url) VALUES
(6, 'Taco Fiesta', 'Authentic Mexican street food and tacos', '987 Sunset Blvd, Southside', '555-0106', 'Mexican', 4.6, 1, 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400');

INSERT IGNORE INTO restaurants (id, name, description, address, phone, cuisine, rating, is_open, image_url) VALUES
(7, 'Mediterranean Delight', 'Fresh Mediterranean cuisine with healthy options', '147 Ocean Drive, Beachside', '555-0107', 'Mediterranean', 4.5, 1, 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400');

INSERT IGNORE INTO restaurants (id, name, description, address, phone, cuisine, rating, is_open, image_url) VALUES
(8, 'Thai Orchid', 'Authentic Thai flavors from Bangkok', '258 River Road, Northside', '555-0108', 'Thai', 4.4, 1, 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=400');

-- =============================================
-- MENU ITEMS
-- =============================================

-- Mario's Pizza (restaurant_id = 1)
INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(1, 'Margherita Pizza', 'Classic tomato sauce, mozzarella, and fresh basil', 12.99, 'Pizza', 1, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300', 1);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(2, 'Pepperoni Pizza', 'Loaded with pepperoni and extra cheese', 14.99, 'Pizza', 1, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=300', 1);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(3, 'Four Cheese Pizza', 'Mozzarella, parmesan, gorgonzola, and ricotta', 15.99, 'Pizza', 1, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300', 1);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(4, 'Garlic Bread', 'Toasted bread with garlic butter and herbs', 4.99, 'Sides', 1, 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=300', 1);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(5, 'Spaghetti Carbonara', 'Creamy pasta with bacon, egg, and parmesan', 13.99, 'Pasta', 1, 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=300', 1);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(6, 'Tiramisu', 'Classic Italian coffee-flavored dessert', 6.99, 'Desserts', 1, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300', 1);

-- Burger Barn (restaurant_id = 2)
INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(7, 'Classic Cheeseburger', 'Beef patty with cheddar, lettuce, tomato, and special sauce', 10.99, 'Burgers', 1, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300', 2);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(8, 'Bacon BBQ Burger', 'Double patty with crispy bacon and BBQ sauce', 13.99, 'Burgers', 1, 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=300', 2);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(9, 'Mushroom Swiss Burger', 'Beef patty with sauteed mushrooms and Swiss cheese', 12.99, 'Burgers', 1, 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=300', 2);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(10, 'French Fries', 'Crispy golden fries with seasoning', 3.99, 'Sides', 1, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=300', 2);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(11, 'Onion Rings', 'Beer-battered crispy onion rings', 4.99, 'Sides', 1, 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=300', 2);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(12, 'Chicken Wings', 'Crispy buffalo wings with ranch dip', 9.99, 'Appetizers', 1, 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=300', 2);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(13, 'Milkshake', 'Creamy vanilla, chocolate, or strawberry shake', 5.99, 'Beverages', 1, 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=300', 2);

-- Tokyo Sushi (restaurant_id = 3)
INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(14, 'California Roll', 'Crab, avocado, and cucumber wrapped in seaweed and rice', 8.99, 'Sushi Rolls', 1, 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=300', 3);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(15, 'Salmon Sashimi', 'Fresh sliced salmon, 8 pieces', 14.99, 'Sashimi', 1, 'https://images.unsplash.com/photo-1534256958597-7fe685cbd745?w=300', 3);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(16, 'Dragon Roll', 'Eel, crab, cucumber topped with avocado', 16.99, 'Sushi Rolls', 1, 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=300', 3);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(17, 'Miso Soup', 'Traditional Japanese soup with tofu and seaweed', 3.99, 'Soups', 1, 'https://images.unsplash.com/photo-1607301406259-dfb186e15de8?w=300', 3);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(18, 'Edamame', 'Steamed soybeans with sea salt', 4.99, 'Appetizers', 1, 'https://images.unsplash.com/photo-1564093497595-593b96d80180?w=300', 3);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(19, 'Tuna Nigiri', 'Fresh tuna on seasoned rice, 4 pieces', 12.99, 'Nigiri', 1, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=300', 3);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(20, 'Tempura Udon', 'Thick noodles in dashi broth with shrimp tempura', 13.99, 'Noodles', 1, 'https://images.unsplash.com/photo-1618841557871-b4664fbf0cb3?w=300', 3);

-- Spice Garden (restaurant_id = 4)
INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(21, 'Butter Chicken', 'Tender chicken in creamy tomato sauce with basmati rice', 15.99, 'Main Course', 1, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=300', 4);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(22, 'Vegetable Samosa', 'Crispy pastry filled with spiced potatoes and peas', 5.99, 'Appetizers', 1, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300', 4);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(23, 'Chicken Biryani', 'Fragrant basmati rice with spiced chicken', 14.99, 'Main Course', 1, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300', 4);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(24, 'Palak Paneer', 'Cottage cheese cubes in creamy spinach gravy', 12.99, 'Main Course', 1, 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=300', 4);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(25, 'Garlic Naan', 'Freshly baked flatbread with garlic', 2.99, 'Breads', 1, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300', 4);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(26, 'Tandoori Chicken', 'Marinated chicken cooked in clay oven', 16.99, 'Main Course', 1, 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=300', 4);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(27, 'Dal Makhani', 'Creamy black lentils slow-cooked overnight', 11.99, 'Main Course', 1, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300', 4);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(28, 'Mango Lassi', 'Sweet yogurt drink with mango pulp', 4.99, 'Beverages', 1, 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=300', 4);

-- Golden Dragon (restaurant_id = 5)
INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(29, 'Special Fried Rice', 'Wok-fried rice with shrimp, chicken, and vegetables', 11.99, 'Rice Dishes', 1, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=300', 5);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(30, 'Kung Pao Chicken', 'Spicy stir-fried chicken with peanuts and vegetables', 13.99, 'Main Course', 1, 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=300', 5);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(31, 'Sweet and Sour Pork', 'Crispy pork with tangy sweet and sour sauce', 12.99, 'Main Course', 1, 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=300', 5);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(32, 'Spring Rolls', 'Crispy vegetable spring rolls with dipping sauce', 5.99, 'Appetizers', 1, 'https://images.unsplash.com/photo-1548507200-ced4664fd960?w=300', 5);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(33, 'Wonton Soup', 'Clear broth with pork dumplings and vegetables', 6.99, 'Soups', 1, 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=300', 5);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(34, 'Beef Chow Mein', 'Stir-fried noodles with beef and vegetables', 12.99, 'Noodles', 1, 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300', 5);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(35, 'Dim Sum Platter', 'Assorted steamed dumplings', 14.99, 'Appetizers', 1, 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=300', 5);

-- Taco Fiesta (restaurant_id = 6)
INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(36, 'Street Tacos', 'Three soft corn tortillas with seasoned beef, cilantro, and onion', 9.99, 'Tacos', 1, 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=300', 6);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(37, 'Chicken Quesadilla', 'Grilled tortilla stuffed with chicken and melted cheese', 10.99, 'Main Course', 1, 'https://images.unsplash.com/photo-1618040996337-56904b7850b9?w=300', 6);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(38, 'Beef Burrito', 'Large flour tortilla with seasoned beef, rice, beans, and salsa', 12.99, 'Burritos', 1, 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=300', 6);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(39, 'Guacamole and Chips', 'Fresh avocado dip with tortilla chips', 6.99, 'Appetizers', 1, 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=300', 6);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(40, 'Churros', 'Fried dough sticks with cinnamon sugar and chocolate dip', 5.99, 'Desserts', 1, 'https://images.unsplash.com/photo-1624371414361-e670edf3d69f?w=300', 6);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(41, 'Nachos Supreme', 'Loaded nachos with beef, cheese, jalapenos, and sour cream', 11.99, 'Appetizers', 1, 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=300', 6);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(42, 'Horchata', 'Traditional Mexican rice drink', 3.99, 'Beverages', 1, 'https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=300', 6);

-- Mediterranean Delight (restaurant_id = 7)
INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(43, 'Chicken Shawarma Wrap', 'Grilled chicken with tahini, pickles, and garlic sauce', 11.99, 'Wraps', 1, 'https://images.unsplash.com/photo-1561651823-34feb02250e4?w=300', 7);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(44, 'Falafel Plate', 'Crispy chickpea fritters with hummus, salad, and pita', 10.99, 'Main Course', 1, 'https://images.unsplash.com/photo-1593001874117-c99c800e3eb7?w=300', 7);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(45, 'Greek Salad', 'Fresh cucumbers, tomatoes, olives, and feta cheese', 8.99, 'Salads', 1, 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=300', 7);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(46, 'Hummus with Pita', 'Creamy chickpea dip with warm pita bread', 6.99, 'Appetizers', 1, 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=300', 7);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(47, 'Lamb Kebab', 'Grilled lamb skewers with rice and vegetables', 16.99, 'Main Course', 1, 'https://images.unsplash.com/photo-1544025162-d76694265947?w=300', 7);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(48, 'Baklava', 'Sweet pastry with layers of filo, nuts, and honey', 5.99, 'Desserts', 1, 'https://images.unsplash.com/photo-1598110750624-207050c4f28c?w=300', 7);

-- Thai Orchid (restaurant_id = 8)
INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(49, 'Pad Thai', 'Stir-fried rice noodles with shrimp, peanuts, and lime', 13.99, 'Noodles', 1, 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=300', 8);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(50, 'Green Curry', 'Creamy coconut curry with chicken and Thai basil', 14.99, 'Main Course', 1, 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=300', 8);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(51, 'Tom Yum Soup', 'Hot and sour soup with shrimp and mushrooms', 7.99, 'Soups', 1, 'https://images.unsplash.com/photo-1548943487-a2e4e43b4853?w=300', 8);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(52, 'Mango Sticky Rice', 'Sweet glutinous rice with fresh mango and coconut cream', 6.99, 'Desserts', 1, 'https://images.unsplash.com/photo-1609501676725-7186f017a4b7?w=300', 8);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(53, 'Thai Iced Tea', 'Sweet and creamy orange tea with condensed milk', 3.99, 'Beverages', 1, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=300', 8);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(54, 'Satay Skewers', 'Grilled chicken skewers with peanut sauce', 8.99, 'Appetizers', 1, 'https://images.unsplash.com/photo-1529563021893-cc83c992d75d?w=300', 8);

INSERT IGNORE INTO menu_items (id, name, description, price, category, is_available, image_url, restaurant_id) VALUES
(55, 'Massaman Curry', 'Rich curry with beef, potatoes, and peanuts', 15.99, 'Main Course', 1, 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=300', 8);
