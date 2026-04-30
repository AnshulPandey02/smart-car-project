const mongoose = require("mongoose");
const Car = require("../models/Car");

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toNumber(value, field) {
  if (value === "" || value === undefined || value === null) {
    throw new Error(`${field} is required`);
  }
  const n = Number(value);
  if (!Number.isFinite(n)) {
    throw new Error(`${field} must be a number`);
  }
  return n;
}

function toInt(value, field) {
  const n = parseInt(value, 10);
  if (!Number.isFinite(n)) {
    throw new Error(`${field} must be a whole number`);
  }
  return n;
}

function normalizeCarInput(body, { partial } = {}) {
  const out = {};

  if (body.title !== undefined) {
    out.title = String(body.title).trim();
  } else if (!partial) {
    throw new Error("Title is required");
  }

  if (body.brand !== undefined) {
    out.brand = String(body.brand).trim();
  } else if (!partial) {
    throw new Error("Brand is required");
  }

  if (body.price !== undefined) {
    out.price = toNumber(body.price, "price");
  } else if (!partial) {
    throw new Error("Price is required");
  }

  if (body.year !== undefined) {
    out.year = toInt(body.year, "year");
  } else if (!partial) {
    throw new Error("Year is required");
  }

  if (body.fuelType !== undefined) {
    out.fuelType = String(body.fuelType).trim();
  } else if (!partial) {
    throw new Error("Fuel type is required");
  }

  if (body.kmDriven !== undefined) {
    out.kmDriven = toNumber(body.kmDriven, "kmDriven");
  } else if (!partial) {
    throw new Error("KM driven is required");
  }

  if (body.description !== undefined) {
    out.description = String(body.description).trim();
  }

  return out;
}

const ALLOWED_UPDATE_FIELDS = [
  "title",
  "brand",
  "price",
  "year",
  "fuelType",
  "kmDriven",
  "description",
];

function pickUpdates(body) {
  const subset = {};
  for (const key of ALLOWED_UPDATE_FIELDS) {
    if (body[key] !== undefined) subset[key] = body[key];
  }
  return subset;
}

function canModifyListing(car, userId) {
  if (!car.seller) {
    return true;
  }
  return car.seller.equals(userId);
}

exports.addCar = async (req, res) => {
  try {
    const data = normalizeCarInput(req.body, { partial: false });

    const newCar = await Car.create({
      ...data,
      seller: req.userId,
    });

    res.status(201).json({
      message: "Car added successfully",
      car: newCar,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Validation failed",
        errors: Object.values(error.errors).map((e) => e.message),
      });
    }
    const msg = error.message || "Server error";
    const status = msg.includes("required") || msg.includes("must be") ? 400 : 500;
    res.status(status).json({ message: msg });
  }
};

exports.getAllCars = async (req, res) => {
  try {
    const filter = {};
    const q = req.query.q || req.query.search;
    if (q && String(q).trim()) {
      const rx = new RegExp(escapeRegex(String(q).trim()), "i");
      filter.$or = [
        { title: rx },
        { brand: rx },
        { description: rx },
      ];
    }

    if (req.query.brand && String(req.query.brand).trim()) {
      filter.brand = new RegExp(escapeRegex(String(req.query.brand).trim()), "i");
    }

    const minPrice = req.query.minPrice != null ? Number(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice != null ? Number(req.query.maxPrice) : null;
    if (
      (minPrice != null && Number.isFinite(minPrice)) ||
      (maxPrice != null && Number.isFinite(maxPrice))
    ) {
      filter.price = {};
      if (minPrice != null && Number.isFinite(minPrice)) {
        filter.price.$gte = minPrice;
      }
      if (maxPrice != null && Number.isFinite(maxPrice)) {
        filter.price.$lte = maxPrice;
      }
    }

    let limit = parseInt(req.query.limit, 10);
    if (!Number.isFinite(limit) || limit < 1) limit = 100;
    limit = Math.min(limit, 200);

    const sort = req.query.sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };

    const cars = await Car.find(filter).sort(sort).limit(limit).lean();

    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: error.message || "Server error" });
  }
};

exports.updateCar = async (req, res) => {
  try {
    const carId = req.params.id;
    if (!mongoose.isValidObjectId(carId)) {
      return res.status(400).json({ message: "Invalid car id" });
    }

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }

    if (!canModifyListing(car, req.userId)) {
      return res.status(403).json({ message: "You can only edit your own listings" });
    }

    const updatesRaw = pickUpdates(req.body);
    if (Object.keys(updatesRaw).length === 0) {
      return res.status(400).json({ message: "No valid fields to update" });
    }

    const merged = {
      title: car.title,
      brand: car.brand,
      price: car.price,
      year: car.year,
      fuelType: car.fuelType,
      kmDriven: car.kmDriven,
      description: car.description,
      ...updatesRaw,
    };

    const data = normalizeCarInput(merged, { partial: false });

    const updatedCar = await Car.findByIdAndUpdate(
      carId,
      { $set: data },
      { new: true, runValidators: true }
    );

    res.json({
      message: "Car updated successfully",
      car: updatedCar,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Validation failed",
        errors: Object.values(error.errors).map((e) => e.message),
      });
    }
    const msg = error.message || "Server error";
    const status = msg.includes("required") || msg.includes("must be") ? 400 : 500;
    res.status(status).json({ message: msg });
  }
};

exports.deleteCar = async (req, res) => {
  try {
    const carId = req.params.id;
    if (!mongoose.isValidObjectId(carId)) {
      return res.status(400).json({ message: "Invalid car id" });
    }

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }

    if (!canModifyListing(car, req.userId)) {
      return res.status(403).json({ message: "You can only delete your own listings" });
    }

    await Car.findByIdAndDelete(carId);

    res.json({ message: "Car deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message || "Server error" });
  }
};

exports.getSingleCar = async (req, res) => {
  try {
    const carId = req.params.id;
    if (!mongoose.isValidObjectId(carId)) {
      return res.status(400).json({ message: "Invalid car id" });
    }

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }

    res.json(car);
  } catch (error) {
    res.status(500).json({ message: error.message || "Server error" });
  }
};
