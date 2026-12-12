const { Address } = require("../models");

// ADD CUSTOMER ADDRESS
const addAddress = async (userId, addressData) => {
  const {
    fullName,
    phone,
    addressLine,
    city,
    state,
    postalCode,
    country,
    isDefault,
  } = addressData;

  const address = await Address.create({
    userId,
    fullName,
    phone,
    addressLine,
    city,
    state,
    postalCode,
    country,
    isDefault: isDefault || false,
  });

  return address;
};

// GET ALL CUSTOMER ADDRESSES
const getMyAddresses = async (userId) => {
  const addresses = await Address.findAll({
    where: { userId },
    order: [["createdAt", "DESC"]],
  });

  return addresses;
};

// UPDATE CUSTOMER ADDRESS
const updateAddress = async (userId, addressId, addressData) => {
  const address = await Address.findOne({
    where: {
      id: addressId,
      userId,
    },
  });

  if (!address) {
    throw new Error("Address not found");
  }

  await address.update(addressData);

  return address;
};
// DELETE CUSTOMER ADDRESS
const deleteAddress = async (userId, addressId) => {
  const address = await Address.findOne({
    where: {
      id: addressId,
      userId,
    },
  });

  if (!address) {
    throw new Error("Address not found");
  }

  await address.destroy();

  return address;
};
// SET DEFAULT ADDRESS
const setDefaultAddress = async (userId, addressId) => {
  const address = await Address.findOne({
    where: {
      id: addressId,
      userId,
    },
  });

  if (!address) {
    throw new Error("Address not found");
  }

  await Address.update(
    { isDefault: false },
    { where: { userId } }
  );

  await address.update({ isDefault: true });

  return address;
};

module.exports = {
  addAddress,
  getMyAddresses,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};