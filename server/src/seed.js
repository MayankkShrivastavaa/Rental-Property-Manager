const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const dns = require("dns");
dns.setServers(["8.8.8.8"]);

const fs = require("fs");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const UserModel = require("./models/userModel");
const CategoryModel = require("./models/categoryModel");
const PropertyModel = require("./models/PropertyModel");
const RentalRequestModel = require("./models/rentalRequestModel");

const uploadsDir = path.join(__dirname, "uploads");

function getUploadedImages() {
  if (!fs.existsSync(uploadsDir)) return [];
  return fs
    .readdirSync(uploadsDir)
    .filter((file) => /\.(png|jpe?g|webp)$/i.test(file));
}

async function seed() {
  const isFresh = process.argv.includes("--fresh");

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  if (isFresh) {
    console.log("--fresh flag detected: clearing existing collections...");
    await Promise.all([
      RentalRequestModel.deleteMany({}),
      PropertyModel.deleteMany({}),
      CategoryModel.deleteMany({}),
      UserModel.deleteMany({}),
    ]);
  }

  const imageByCategory = {
    Apartment: ["prop-apartment.jpg"],
    Studio: ["prop-studio.jpg"],
    Villa: ["prop-villa.jpg"],
    Penthouse: ["prop-penthouse.jpg"],
    PG: ["prop-pg.jpg"],
  };

  // 1. Seed Users (Admin, Owners, Renters)
  const usersSeed = [
    {
      fullName: "Siddharth Verma",
      email: "admin@rental.com",
      passwordPlain: "Siddharth@123",
      phone: "9820010001",
      bio: "Platform administrator overseeing listings, categories, and rental operations.",
      role: "admin",
      profileImage: "",
    },
    {
      fullName: "Rajesh Sharma",
      email: "rajesh.owner@rental.com",
      passwordPlain: "Rajesh@123",
      phone: "9820020001",
      bio: "Residential property owner with verified apartments and studios across Mumbai.",
      role: "owner",
      profileImage: "",
    },
    {
      fullName: "Priya Nair",
      email: "priya.owner@rental.com",
      passwordPlain: "Priya@123",
      phone: "9820020002",
      bio: "Real estate host offering modern villas and family homes in Bengaluru and Pune.",
      role: "owner",
      profileImage: "",
    },
    {
      fullName: "Vikram Malhotra",
      email: "vikram.owner@rental.com",
      passwordPlain: "Vikram@123",
      phone: "9820020003",
      bio: "Managing premium penthouses, PGs, and furnished flats in Delhi NCR and Hyderabad.",
      role: "owner",
      profileImage: "",
    },
    {
      fullName: "Aarav Mehta",
      email: "aarav.user@rental.com",
      passwordPlain: "Aarav@123",
      phone: "9820030001",
      bio: "Software engineer looking for a well-connected 2BHK apartment near metro stations.",
      role: "user",
      profileImage: "",
    },
    {
      fullName: "Neha Kulkarni",
      email: "neha.user@rental.com",
      passwordPlain: "Neha@123",
      phone: "9820030002",
      bio: "Product designer seeking a bright, quiet studio or 1BHK with workspace.",
      role: "user",
      profileImage: "",
    },
    {
      fullName: "Rohan Deshmukh",
      email: "rohan.user@rental.com",
      passwordPlain: "Rohan@123",
      phone: "9820030003",
      bio: "Finance analyst relocating to Mumbai and looking for a semi-furnished flat.",
      role: "user",
      profileImage: "",
    },
    {
      fullName: "Ananya Iyer",
      email: "ananya.user@rental.com",
      passwordPlain: "Ananya@123",
      phone: "9820030004",
      bio: "Postgraduate student exploring affordable PG and shared accommodation options.",
      role: "user",
      profileImage: "",
    },
  ];

  const userByEmail = {};
  for (const u of usersSeed) {
    const hashedPassword = await bcrypt.hash(u.passwordPlain, 10);
    let existing = await UserModel.findOne({ email: u.email });
    if (!existing) {
      existing = await UserModel.create({
        fullName: u.fullName,
        email: u.email,
        password: hashedPassword,
        phone: u.phone,
        bio: u.bio,
        role: u.role,
        profileImage: u.profileImage,
      });
      console.log(`Created user: ${u.email} (${u.role})`);
    } else {
      existing.password = hashedPassword;
      existing.profileImage = u.profileImage;
      await existing.save();
      console.log(`User exists, updated password & avatar: ${u.email}`);
    }
    userByEmail[u.email] = existing;
  }

  // 2. Seed Categories
  const categoriesSeed = [
    {
      categoryName: "Apartment",
      description: "Multi-bedroom residential apartments in gated societies and high-rises.",
      status: "active",
    },
    {
      categoryName: "Villa",
      description: "Spacious independent houses and duplex villas with private gardens.",
      status: "active",
    },
    {
      categoryName: "Studio",
      description: "Compact open-plan studio apartments ideal for solo professionals.",
      status: "active",
    },
    {
      categoryName: "PG",
      description: "Paying guest accommodations with furnished rooms and shared amenities.",
      status: "active",
    },
    {
      categoryName: "Penthouse",
      description: "Luxury top-floor residences featuring panoramic views and private terraces.",
      status: "active",
    },
    {
      categoryName: "Shared Flat",
      description: "Single rooms available within larger shared residential apartments.",
      status: "inactive",
    },
  ];

  const categoryByName = {};
  for (const c of categoriesSeed) {
    let existing = await CategoryModel.findOne({ categoryName: c.categoryName });
    if (!existing) {
      existing = await CategoryModel.create(c);
      console.log(`Created category: ${c.categoryName}`);
    } else {
      console.log(`Category exists, skipped: ${c.categoryName}`);
    }
    categoryByName[c.categoryName] = existing;
  }

  // 3. Seed Properties (13 properties across 3 owners)
  const propertiesSeed = [
    {
      title: "Sunny 2BHK Apartment in Andheri West",
      description:
        "Bright, airy 2BHK apartment located 5 minutes from Andheri Metro Station. Features modular kitchen, two balconies, 24/7 security, covered parking, and easy access to cafes, supermarkets, and corporate parks.",
      category: "Apartment",
      ownerEmail: "rajesh.owner@rental.com",
      location: "Andheri West, Mumbai",
      price: 18500,
      bedRooms: 2,
      bathRooms: 2,
      area: 980,
      status: "available",
    },
    {
      title: "Cozy Sea-Breeze Studio near Bandra Carter Road",
      description:
        "Fully furnished modern studio apartment with high-speed Wi-Fi, queen bed, work desk, AC, and compact kitchenette. Ideal for working professionals who want walkable access to Bandra cafes and seafront.",
      category: "Studio",
      ownerEmail: "rajesh.owner@rental.com",
      location: "Bandra West, Mumbai",
      price: 22000,
      bedRooms: 1,
      bathRooms: 1,
      area: 480,
      status: "available",
    },
    {
      title: "Spacious 3BHK Family Flat in Powai",
      description:
        "Lake-facing 3BHK residence inside a gated township with swimming pool, clubhouse, gym, and children's play area. Semi-furnished with wardrobes, geysers, and chimney.",
      category: "Apartment",
      ownerEmail: "rajesh.owner@rental.com",
      location: "Powai, Mumbai",
      price: 42000,
      bedRooms: 3,
      bathRooms: 3,
      area: 1450,
      status: "available",
    },
    {
      title: "Modern 2BHK Near Lower Parel Business District",
      description:
        "Well-maintained 2BHK apartment with abundant natural light, vitrified flooring, modular kitchen, and reserved stilt parking. Walking distance to Lower Parel offices and Phoenix Palladium.",
      category: "Apartment",
      ownerEmail: "rajesh.owner@rental.com",
      location: "Lower Parel, Mumbai",
      price: 36000,
      bedRooms: 2,
      bathRooms: 2,
      area: 1050,
      status: "rented",
    },
    {
      title: "Budget 1BHK Starter Home in Malad East",
      description:
        "Clean and peaceful 1BHK flat close to Western Express Highway and metro station. Includes piped gas connection, inverter backup, and 24-hour water supply.",
      category: "Apartment",
      ownerEmail: "rajesh.owner@rental.com",
      location: "Malad East, Mumbai",
      price: 14000,
      bedRooms: 1,
      bathRooms: 1,
      area: 620,
      status: "available",
    },
    {
      title: "Skyline Penthouse Suite in Worli",
      description:
        "Exclusive 4BHK duplex penthouse with private landscaped terrace, floor-to-ceiling windows, smart home lighting, and two dedicated EV-ready parking bays.",
      category: "Penthouse",
      ownerEmail: "rajesh.owner@rental.com",
      location: "Worli, Mumbai",
      price: 85000,
      bedRooms: 4,
      bathRooms: 4,
      area: 2800,
      status: "inactive",
    },
    {
      title: "Garden Duplex Villa in Indiranagar",
      description:
        "Independent 3BHK villa tucked in a quiet tree-lined lane in Indiranagar. Features a private backyard lawn, teakwood interiors, home office nook, and solar water heating.",
      category: "Villa",
      ownerEmail: "priya.owner@rental.com",
      location: "Indiranagar, Bengaluru",
      price: 55000,
      bedRooms: 3,
      bathRooms: 3,
      area: 2200,
      status: "available",
    },
    {
      title: "Minimalist 1BHK Tech Hub Apartment in Koramangala",
      description:
        "Contemporary 1BHK apartment designed for remote workers and startup founders. Includes ergonomic study corner, washing machine, refrigerator, and power backup.",
      category: "Apartment",
      ownerEmail: "priya.owner@rental.com",
      location: "Koramangala, Bengaluru",
      price: 19500,
      bedRooms: 1,
      bathRooms: 1,
      area: 680,
      status: "available",
    },
    {
      title: "Quiet 2BHK Balcony Flat in Koregaon Park",
      description:
        "Charming 2BHK surrounded by greenery in Koregaon Park. Large sit-out balcony, cross ventilation, pet-friendly society, and close to popular restaurants.",
      category: "Apartment",
      ownerEmail: "priya.owner@rental.com",
      location: "Koregaon Park, Pune",
      price: 24000,
      bedRooms: 2,
      bathRooms: 2,
      area: 1120,
      status: "available",
    },
    {
      title: "Executive Studio Loft in Baner",
      description:
        "Sleek loft-style studio near Balewadi High Street with floor-to-ceiling glass, modular pantry, and gym access. Great for IT professionals.",
      category: "Studio",
      ownerEmail: "priya.owner@rental.com",
      location: "Baner, Pune",
      price: 15500,
      bedRooms: 1,
      bathRooms: 1,
      area: 510,
      status: "rented",
    },
    {
      title: "Premium Twin-Sharing PG in Cyber City",
      description:
        "Fully managed PG accommodation with home-style meals, daily housekeeping, biometric entry, high-speed internet, and laundry service just 10 minutes from Cyber Hub.",
      category: "PG",
      ownerEmail: "vikram.owner@rental.com",
      location: "DLF Phase 3, Gurugram",
      price: 11000,
      bedRooms: 1,
      bathRooms: 1,
      area: 320,
      status: "available",
    },
    {
      title: "Luxury 3BHK High-Rise in Jubilee Hills",
      description:
        "Elegant 3BHK apartment on the 14th floor offering unobstructed city views, Italian marble flooring, clubhouse access, and concierge desk.",
      category: "Apartment",
      ownerEmail: "vikram.owner@rental.com",
      location: "Jubilee Hills, Hyderabad",
      price: 38000,
      bedRooms: 3,
      bathRooms: 3,
      area: 1780,
      status: "available",
    },
    {
      title: "Affordable Student PG near Hauz Khas Metro",
      description:
        "Safe and clean PG accommodation for students and young professionals. Includes study table, bookshelf, RO drinking water, and common lounge.",
      category: "PG",
      ownerEmail: "vikram.owner@rental.com",
      location: "Hauz Khas, New Delhi",
      price: 9500,
      bedRooms: 1,
      bathRooms: 1,
      area: 280,
      status: "available",
    },
  ];

  const propertyByTitle = {};
  for (const p of propertiesSeed) {
    const owner = userByEmail[p.ownerEmail];
    const category = categoryByName[p.category];
    const matchedImages = imageByCategory[p.category] || [];
    let existing = await PropertyModel.findOne({
      title: p.title,
      ownerId: owner._id,
    });
    if (!existing) {
      existing = await PropertyModel.create({
        title: p.title,
        description: p.description,
        categoryId: category._id,
        ownerId: owner._id,
        location: p.location,
        price: p.price,
        bedRooms: p.bedRooms,
        bathRooms: p.bathRooms,
        area: p.area,
        images: matchedImages,
        status: p.status,
      });
      console.log(`Created property: ${p.title}`);
    } else {
      existing.images = matchedImages;
      await existing.save();
      console.log(`Property exists, updated images: ${p.title}`);
    }
    propertyByTitle[p.title] = existing;
  }

  // 4. Seed Rental Requests (pending, approved, rejected)
  const requestsSeed = [
    {
      userEmail: "aarav.user@rental.com",
      propertyTitle: "Sunny 2BHK Apartment in Andheri West",
      message:
        "Hi Rajesh, I work nearby in Andheri East and would love to schedule a visit this weekend.",
      status: "pending",
    },
    {
      userEmail: "rohan.user@rental.com",
      propertyTitle: "Sunny 2BHK Apartment in Andheri West",
      message:
        "Hello, I am relocating to Mumbai next month and am very interested in renting this 2BHK.",
      status: "pending",
    },
    {
      userEmail: "neha.user@rental.com",
      propertyTitle: "Cozy Sea-Breeze Studio near Bandra Carter Road",
      message:
        "Hi! I am a product designer working remotely and this studio looks like a great fit for me.",
      status: "pending",
    },
    {
      userEmail: "aarav.user@rental.com",
      propertyTitle: "Modern 2BHK Near Lower Parel Business District",
      message:
        "Looking for a long-term 11-month lease starting immediately. Ready to submit documents.",
      status: "approved",
    },
    {
      userEmail: "rohan.user@rental.com",
      propertyTitle: "Modern 2BHK Near Lower Parel Business District",
      message:
        "Interested in this Lower Parel flat for a 1-year stay. Please let me know if it is still open.",
      status: "rejected",
    },
    {
      userEmail: "aarav.user@rental.com",
      propertyTitle: "Garden Duplex Villa in Indiranagar",
      message:
        "Hi Priya, checking if this villa is available for a family of three starting next month.",
      status: "rejected",
    },
    {
      userEmail: "aarav.user@rental.com",
      propertyTitle: "Minimalist 1BHK Tech Hub Apartment in Koramangala",
      message:
        "Hello Priya, I am interested in this 1BHK in Koramangala and can move in from the 1st.",
      status: "pending",
    },
    {
      userEmail: "neha.user@rental.com",
      propertyTitle: "Executive Studio Loft in Baner",
      message:
        "Hi Priya, I would like to rent this studio loft in Baner for at least one year.",
      status: "approved",
    },
    {
      userEmail: "rohan.user@rental.com",
      propertyTitle: "Spacious 3BHK Family Flat in Powai",
      message:
        "Hi Rajesh, my family is looking for a 3BHK in Powai. Would love to view the flat soon.",
      status: "pending",
    },
    {
      userEmail: "neha.user@rental.com",
      propertyTitle: "Quiet 2BHK Balcony Flat in Koregaon Park",
      message:
        "Hello Priya, I have a small cat and love the Koregaon Park area. Can we arrange a visit?",
      status: "pending",
    },
  ];

  for (const r of requestsSeed) {
    const user = userByEmail[r.userEmail];
    const property = propertyByTitle[r.propertyTitle];
    const existing = await RentalRequestModel.findOne({
      userId: user._id,
      propertyId: property._id,
    });

    if (!existing) {
      await RentalRequestModel.create({
        userId: user._id,
        propertyId: property._id,
        ownerId: property.ownerId,
        message: r.message,
        status: r.status,
      });
      console.log(
        `Created rental request: ${r.userEmail} -> ${r.propertyTitle} (${r.status})`,
      );
    } else {
      console.log(
        `Rental request exists, skipped: ${r.userEmail} -> ${r.propertyTitle}`,
      );
    }
  }

  console.log("\nSeed completed successfully!");
  console.log("Login credentials:");
  console.log("  Admin : admin@rental.com / Siddharth@123");
  console.log("  Owner : rajesh.owner@rental.com / Rajesh@123");
  console.log("  Owner : priya.owner@rental.com / Priya@123");
  console.log("  Owner : vikram.owner@rental.com / Vikram@123");
  console.log("  User  : aarav.user@rental.com / Aarav@123");
  console.log("  User  : neha.user@rental.com / Neha@123");
  console.log("  User  : rohan.user@rental.com / Rohan@123");
  console.log("  User  : ananya.user@rental.com / Ananya@123");

  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});
