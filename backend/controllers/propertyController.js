const Property = require("../models/Property");

exports.getProperties = async (req, res) => {
  try {
    const properties = await Property.find().populate("owner", "firstName lastName email");
    res.json(properties);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to fetch properties." });
  }
};

exports.getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate("owner", "firstName lastName email");
    if (!property) {
      return res.status(404).json({ message: "Property not found." });
    }
    res.json(property);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to fetch property." });
  }
};

exports.getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user.id });
    res.json(properties);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to fetch your properties." });
  }
};

exports.createProperty = async (req, res) => {
  try {
    const { title, category, location, price, guests, amenities, desc, img } = req.body;

    if (!title || !category || !location || !price) {
      return res.status(400).json({ message: "Title, category, location and price are required." });
    }

    const property = await Property.create({
      owner: req.user.id,
      title,
      category,
      location,
      price,
      guests: guests || 1,
      amenities: amenities || "",
      desc: desc || "",
      img: img || "",
    });

    res.status(201).json(property);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to create property." });
  }
};

exports.updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: "Property not found." });
    }

    if (property.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to update this property." });
    }

    const { title, category, location, price, guests, amenities, desc, img } = req.body;

    property.title = title || property.title;
    property.category = category || property.category;
    property.location = location || property.location;
    property.price = price || property.price;
    property.guests = guests || property.guests;
    property.amenities = amenities !== undefined ? amenities : property.amenities;
    property.desc = desc !== undefined ? desc : property.desc;
    property.img = img !== undefined ? img : property.img;

    await property.save();
    res.json(property);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to update property." });
  }
};

exports.deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: "Property not found." });
    }

    if (property.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to delete this property." });
    }

    await property.deleteOne();
    res.json({ message: "Property deleted successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to delete property." });
  }
};
