import React, { useState, useEffect } from 'react'
import { fetchSingleProduct } from '../features/product/productSlice';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Spinner from '../components/Spinner';
import { addToCart } from '../features/cart/cartSlice';
import { assets } from '../assets/assets';
import ProductCard from '../components/ProductCard';

function ProductDetails() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const currency = import.meta.env.VITE_CURRENCY;
    const dispatch = useDispatch();

    const {
        singleProduct: product,
        relatedProducts = [],
        loading,
        error
    } = useSelector((state) => state.product);

    console.log("product", product);

    const [thumbnail, setThumbnail] = useState(null);

    // Fetch product
    useEffect(() => {
        if (slug) {
            dispatch(fetchSingleProduct(slug));
            setThumbnail(null);
            window.scrollTo(0, 0);
        }
    }, [dispatch, slug]);

    useEffect(() => {
        if (product?.image?.length) {
            setThumbnail(product.image[0]);
        }
    }, [product]);

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className='text-xl text-red-500 font-medium'>{error}</p>
            </div>
        );
    }

    if (loading || !product) {
        return (
            <div className='min-h-screen flex items-center justify-center'>
                <Spinner />
            </div>
        );
    }

    return (
        <div className="mt-16">
            {/* Breadcrumb */}
            <p>
                <Link to="/">Home</Link> /
                <Link to="/products"> Products</Link> /
                <Link to={`/categories/${product.category}`}> {product.category}</Link> /
                <span className="text-primary"> {product.name}</span>
            </p>

            <div className="flex flex-col md:flex-row gap-16 mt-4">
                {/* Images */}
                <div className="flex gap-3">
                    <div className="flex flex-col gap-3">
                        {product?.image?.map((image, index) => (
                            <div
                                key={index}
                                onClick={() => setThumbnail(image)}
                                className="border w-20 h-20 border-gray-500/30 rounded overflow-hidden cursor-pointer"
                            >
                                <img src={image} alt={`Thumbnail ${index + 1}`} />
                            </div>
                        ))}
                    </div>

                    <div className="border border-gray-500/30 w-80 h-80 md:w-96 md:h-96 rounded overflow-hidden">
                        <img
                            src={thumbnail || product?.image?.[0]}
                            alt="Selected product"
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>

                {/* Product Info */}
                <div className="text-sm w-full md:w-1/2">
                    <h1 className="text-3xl font-medium">{product.name}</h1>

                    <div className="flex items-center gap-0.5 mt-1">
                        {Array(5).fill('').map((_, i) => (
                            <img
                                src={i < 4 ? assets.star_icon : assets.star_dull_icon}
                                alt="star"
                                key={i}
                                className="md:w-4 w-3.5"
                            />
                        ))}
                        <p className="text-base ml-2">(4)</p>
                    </div>

                    <div className="mt-6">
                        <p className="text-gray-500/70 line-through">
                            MRP: {currency}{product.price}
                        </p>
                        <p className="text-2xl font-medium">
                            {currency}{product.offerPrice}
                        </p>
                        <span className="text-gray-500/70">
                            (inclusive of all taxes)
                        </span>
                    </div>

                    <p className="text-base font-medium mt-6">About Product</p>
                    <ul className="list-disc ml-4 text-gray-500/70">
                        {product?.description?.map((desc, index) => (
                            <li key={index}>{desc}</li>
                        ))}
                    </ul>

                    <div className="flex items-center mt-10 gap-4 text-base">
                        <button
                            onClick={() => dispatch(addToCart(product._id))}
                            className="w-full py-3.5 cursor-pointer font-medium bg-gray-100 text-gray-800/80 hover:bg-gray-200 transition"
                        >
                            Add to Cart
                        </button>

                        <button
                            onClick={() => {
                                dispatch(addToCart(product._id));
                                navigate("/cart");
                            }}
                            className="w-full py-3.5 cursor-pointer font-medium bg-primary text-white hover:bg-primary-dull transition"
                        >
                            Buy now
                        </button>
                    </div>
                </div>
            </div>

            {/* Related Products */}
            <div className='flex flex-col items-center mt-20'>
                <div className='flex flex-col items-center w-max'>
                    <p className='text-3xl font-medium'>Related Products</p>
                    <div className='w-24 h-0.5 bg-primary rounded-full mt-2'></div>
                </div>

                <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-6 lg:grid-cols-5 mt-6 w-full'>
                    {relatedProducts?.length > 0 ? (
                        relatedProducts.map((item, index) => (
                            <ProductCard key={index} product={item} />
                        ))
                    ) : (
                        <p className='text-xl text-primary font-medium'>
                            No related products found
                        </p>
                    )}
                </div>

                <button
                    onClick={() => {
                        navigate("/products");
                        window.scrollTo(0, 0);
                    }}
                    className='mx-auto cursor-pointer px-12 my-16 py-2.5 border rounded text-primary hover:bg-primary/10 transition'
                >
                    View all
                </button>
            </div>
        </div>
    );
}

export default ProductDetails;