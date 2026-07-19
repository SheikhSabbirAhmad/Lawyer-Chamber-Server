const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const {
  MongoClient,
  ServerApiVersion,
  ObjectId,
} = require("mongodb");

const multer = require("multer");

const cloudinary = require("./config/cloudinary");

const {
  CloudinaryStorage,
} = require("multer-storage-cloudinary");


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB URI
const uri = process.env.MONGODB_URI;

// MongoDB Client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// ==========================
// Cloudinary Storage
// ==========================

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "lawyer-chamber",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
  },
});

const upload = multer({
  storage,
});

async function run() {
  try {
    await client.connect();

    console.log("✅ MongoDB Connected");

    // Database
    const db = client.db("lawyer-chamber");

    // Collections
    const categoryCollection = db.collection("categories");
    const subCategoryCollection = db.collection("subCategories");
    const serviceCollection = db.collection("services");

    // ==========================
    // Default Categories
    // ==========================

    const defaultCategories = [
      { name: "Corporate Law" },
      { name: "Family Law" },
      { name: "Criminal Law" },
      { name: "Property Law" },
      { name: "Immigration Law" },
      { name: "Tax Law" },
      { name: "Civil Litigation" },
      { name: "Employment Law" },
    ];

    const categoryCount = await categoryCollection.countDocuments();

    if (categoryCount === 0) {
      await categoryCollection.insertMany(defaultCategories);
      console.log("✅ Default Categories Inserted");
    }

    // ==========================
    // Default Sub Categories
    // ==========================

    const defaultSubCategories = [
      {
        categoryName: "Corporate Law",
        name: "Company Registration",
      },
      {
        categoryName: "Corporate Law",
        name: "Business Contracts",
      },
      {
        categoryName: "Corporate Law",
        name: "Legal Compliance",
      },

      {
        categoryName: "Family Law",
        name: "Divorce",
      },
      {
        categoryName: "Family Law",
        name: "Child Custody",
      },
      {
        categoryName: "Family Law",
        name: "Marriage Registration",
      },

      {
        categoryName: "Criminal Law",
        name: "Bail",
      },
      {
        categoryName: "Criminal Law",
        name: "Criminal Defense",
      },

      {
        categoryName: "Property Law",
        name: "Land Registration",
      },
      {
        categoryName: "Property Law",
        name: "Property Dispute",
      },

      {
        categoryName: "Immigration Law",
        name: "Visa Assistance",
      },
      {
        categoryName: "Immigration Law",
        name: "Work Permit",
      },

      {
        categoryName: "Tax Law",
        name: "Income Tax",
      },
      {
        categoryName: "Tax Law",
        name: "VAT Consultancy",
      },

      {
        categoryName: "Civil Litigation",
        name: "Civil Suit",
      },
      {
        categoryName: "Civil Litigation",
        name: "Arbitration",
      },

      {
        categoryName: "Employment Law",
        name: "Employment Contract",
      },
      {
        categoryName: "Employment Law",
        name: "Wrongful Termination",
      },
    ];

    const subCategoryCount =
      await subCategoryCollection.countDocuments();

    if (subCategoryCount === 0) {
      await subCategoryCollection.insertMany(defaultSubCategories);
      console.log("✅ Default Sub Categories Inserted");
    }

    // ==========================
    // Category APIs
    // ==========================

    app.get("/categories", async (req, res) => {
      try {
        const result = await categoryCollection.find().toArray();
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: error.message });
      }
    });

    app.post("/categories", async (req, res) => {
      try {
        const result = await categoryCollection.insertOne(req.body);
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: error.message });
      }
    });

    // ==========================
    // Sub Category APIs
    // ==========================

    app.get("/sub-categories", async (req, res) => {
      try {
        const result = await subCategoryCollection.find().toArray();
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: error.message });
      }
    });

    app.post("/sub-categories", async (req, res) => {
      try {
        const result = await subCategoryCollection.insertOne(req.body);
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: error.message });
      }
    });

    // ==========================
// Service APIs
// ==========================

// Get All Services
app.get("/services", async (req, res) => {
  try {
    const result = await serviceCollection.find().toArray();
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// Get Single Service
app.get("/services/:id", async (req, res) => {
  try {
    const result = await serviceCollection.findOne({
      _id: new ObjectId(req.params.id),
    });

    res.send(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

app.post("/services", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send({ message: "Image is required" });
    }

    const service = {
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      subCategory: req.body.subCategory,
      image: req.file.secure_url || req.file.path,
    };

    const result = await serviceCollection.insertOne(service);
    res.send(result);
  } catch (error) {
    console.error("Service upload error:", error);
    res.status(500).send({
      message: error.message || "Something went wrong while adding the service",
    });
  }
});

// Update Service
app.put("/services/:id", async (req, res) => {
  try {
    const result = await serviceCollection.updateOne(
      {
        _id: new ObjectId(req.params.id),
      },
      {
        $set: req.body,
      }
    );

    res.send(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// Delete Service
app.delete("/services/:id", async (req, res) => {
  try {
    const result = await serviceCollection.deleteOne({
      _id: new ObjectId(req.params.id),
    });

    res.send(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

    console.log("🚀 APIs Ready");
  } catch (error) {
    console.log(error);
  }
}

run().catch(console.dir);

// Root Route
app.get("/", (req, res) => {
  res.send("Lawyer Chamber Server Running...");
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});