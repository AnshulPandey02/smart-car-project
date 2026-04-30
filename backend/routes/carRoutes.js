const express = require("express");
const {
  addCar,
  getAllCars,
  updateCar,
  deleteCar,
  getSingleCar,
} = require("../controllers/carController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getAllCars);
router.post("/add", authMiddleware, addCar);
router.get("/:id", getSingleCar);
router.put("/:id", authMiddleware, updateCar);
router.delete("/:id", authMiddleware, deleteCar);

module.exports = router;
