const mongoose = require("mongoose");

const currentYear = new Date().getFullYear();

const carSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [2, "Title must be at least 2 characters"],
      maxlength: [120, "Title is too long"],
    },
    brand: {
      type: String,
      required: [true, "Brand is required"],
      trim: true,
      maxlength: [60, "Brand is too long"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
      max: [100000000000, "Price too large"],
    },
    year: {
      type: Number,
      required: [true, "Year is required"],
      min: [1980, "Year must be 1980 or later"],
      max: [currentYear + 1, `Year cannot be later than ${currentYear + 1}`],
    },
    fuelType: {
      type: String,
      required: [true, "Fuel type is required"],
      trim: true,
      maxlength: [40, "Fuel type is too long"],
    },
    kmDriven: {
      type: Number,
      required: [true, "KM driven is required"],
      min: [0, "KM driven cannot be negative"],
      max: [2000000, "KM driven seems invalid"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, "Description is too long"],
      default: "",
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

carSchema.index({ brand: 1, createdAt: -1 });

module.exports = mongoose.model("Car", carSchema);
