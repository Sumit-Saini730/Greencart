import Product from "../models/product.model.js";
import { uploadOnCloudinary } from "../config/cloudinary.js";
import slugify from "slugify";

export const addProduct = async (req, res) => {
    try {
        const productData = JSON.parse(req.body.productData);
        const owner = req.user._id;

        const images = req.files;

        const imagesUrl = await Promise.all(
            images.map(async (file) => {
                const uploadedImage = await uploadOnCloudinary(file.path);
                return uploadedImage.secure_url;
            })
        );
        let slug = slugify(productData.name, {
            lower: true,
            strict: true,
            trim: true
        });

        const baseSlug = slug;
        let counter = 1;

        while (await Product.findOne({ slug })) {
            slug = `${baseSlug}-${counter}`;
            counter++;
        }

        const product = await Product.create({
            ...productData,
            slug,
            image: imagesUrl,
            owner
        });

        return res.status(200).json({
            success: true,
            message: "Product added successfully"
        })
    } catch (error) {
        // console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const getProducts = async (req, res) => {
    try {
        const {
            search = "",
            category = "",
            page = 1,
            limit = 20,
            sort = "createdAt",
            order = "desc",
            id
        } = req.query;

        const pageNum = Number(page);
        const limitNum = Number(limit);
        const sortOrder = order === "desc" ? -1 : 1;

        const skip = (pageNum - 1) * limitNum;

        // case: single product by id
        if (id) {

            const product = await Product.findById(id);

            return res.json({
                success: true,
                products: [product],
                currentPage: 1,
                totalPages: 1
            });

        }

        const query = {
            inStock: true,
            name: { $regex: search, $options: "i" },
        };

        if (category) {
            query.category = category;
        }

        const products = await Product.find(query)
            .sort({ [sort]: sortOrder })
            .skip(skip)
            .limit(limitNum);

        const totalProducts = await Product.countDocuments(query);

        return res.status(200).json({
            success: true,
            products,
            totalProducts,
            totalPages: Math.ceil(totalProducts / limitNum),
            currentPage: pageNum,
        });
    } catch (error) {
        // console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const getCartProducts = async (req, res) => {
    try {
        const { cartItems } = req.body;
        const productIds = Object.keys(cartItems);

        const products = await Product.find({
            _id: { $in: productIds }
        })

        const cartProducts = products.map((product) => (
            {
                ...product.toObject(),
                quantity: cartItems[product._id]
            }
        ))

        return res.status(200).json({
            success: true,
            cartProducts
        })
    } catch (error) {
        // console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


export const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }
        return res.status(200).json({
            success: true,
            product
        })
    } catch (error) {
        // console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const geProductBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const product = await Product.findOne({ slug });
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }
        const relatedProducts = await Product.find({
            category: product.category,
            _id: { $ne: product._id }
        }).sort({ createdAt: -1 }).limit(4);

        return res.status(200).json({
            success: true,
            singleProduct: product,
            relatedProducts
        })
    } catch (error) {
        // console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const getSellerProductList = async (req, res) => {
    try {

        const products = await Product.find({ owner: req.user._id })
            .sort({ createdAt: -1 });

        if (products.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No products found",
                products: [],
            });
        }

        return res.status(200).json({
            success: true,
            products,
        });

    } catch (error) {
        // console.error(error.message);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
}

export const getAdminProductList = async (req, res) => {
    try {
        const {
            search = "",
            category = "",
            page = 1,
            limit = 20,
            sort = "createdAt",
            order = "desc",
        } = req.query;

        const pageNum = Number(page);
        const limitNum = Number(limit);
        const sortOrder = order === "desc" ? -1 : 1;

        const skip = (pageNum - 1) * limitNum;

        const query = {
            name: { $regex: search, $options: "i" },
        };

        if (category) {
            query.category = category;
        }

        const products = await Product.find(query)
            .sort({ [sort]: sortOrder })
            .skip(skip)
            .limit(limitNum);

        if (products.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No products found",
                products: [],
            });
        }

        const totalProducts = await Product.countDocuments(query);

        return res.status(200).json({
            success: true,
            products,
            totalProducts,
            totalPages: Math.ceil(totalProducts / limitNum),
            currentPage: pageNum,
        });
    } catch (error) {
        // console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};



export const toggleStock = async (req, res) => {
    try {
        const { id, inStock } = req.body;
        await Product.findByIdAndUpdate(id, { inStock });
        return res.status(200).json({
            success: true,
            message: "Stock updated successfully"
        })
    } catch (error) {
        // console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const searchProducts = async (req, res) => {
    try {
        const { query } = req.query;
        if (!query) {
            return res.status(200).json({
                success: true,
                products: []
            })
        }
        const products = await Product.find({
            name: { $regex: query, $options: "i" }
        })
            .select("id name slug")
            .limit(10);

        return res.status(200).json({
            success: true,
            products
        })

    } catch (error) {
        // console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}