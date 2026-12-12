
const express = require("express");
const router = express.Router();

// Controllers
const {
  createAddress,
  getAddresses,
  editAddress,
  removeAddress,
  makeDefaultAddress,
} = require("../controllers/addressController");

// Middlewares
const authMiddleware = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validateMiddleware");

// Validators
const {
  createAddressSchema,
  updateAddressSchema,
} = require("../validators/addressValidator");

// ADD CUSTOMER ADDRESS
router.post(
  "/",
  authMiddleware,
  validate(createAddressSchema),
  createAddress
);

// GET CUSTOMER ADDRESSES
router.get("/", authMiddleware, getAddresses);

// UPDATE CUSTOMER ADDRESS
router.put(
  "/:id",
  authMiddleware,
  validate(updateAddressSchema),
  editAddress
);

// DELETE CUSTOMER ADDRESS
router.delete("/:id", authMiddleware, removeAddress);

// SET DEFAULT ADDRESS
router.patch("/:id/default", authMiddleware, makeDefaultAddress);

module.exports = router;
