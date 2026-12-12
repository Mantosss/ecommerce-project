const {
  addAddress,
  getMyAddresses,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} = require("../services/addressService");

// ADD CUSTOMER ADDRESS
const createAddress = async (req, res) => {
  try {
    const address = await addAddress(
      req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Address added successfully",
      data: address,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// GET CUSTOMER ADDRESSES
const getAddresses = async (req, res) => {
  try {
    const addresses = await getMyAddresses(req.user.id);

    res.status(200).json({
      success: true,
      count: addresses.length,
      data: addresses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// UPDATE CUSTOMER ADDRESS
const editAddress = async (req, res) => {
  try {
    const address = await updateAddress(
      req.user.id,
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Address updated successfully",
      data: address,
    });
  } catch (error) {
    res.status(error.message === "Address not found" ? 404 : 500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE CUSTOMER ADDRESS
const removeAddress = async (req, res) => {
  try {
    await deleteAddress(req.user.id, req.params.id);

    res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (error) {
    res.status(error.message === "Address not found" ? 404 : 500).json({
      success: false,
      message: error.message,
    });
  }
};

// SET DEFAULT ADDRESS
const makeDefaultAddress = async (req, res) => {
  try {
    const address = await setDefaultAddress(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: "Default address updated successfully",
      data: address,
    });
  } catch (error) {
    res.status(error.message === "Address not found" ? 404 : 500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createAddress,
  getAddresses,
  editAddress,
  removeAddress,
  makeDefaultAddress,
};