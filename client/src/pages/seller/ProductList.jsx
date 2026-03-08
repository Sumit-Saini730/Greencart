import React, { use, useEffect, useState } from 'react'
import api from "../../api/api";
import { useSelector } from 'react-redux'
import { toast } from "react-hot-toast"
import { assets } from '../../assets/assets';

function ProductList() {
  const currency = import.meta.env.VITE_CURRENCY
  const { user } = useSelector((state) => state.auth)

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(false);

  const [debounceSearch, setDebounceSearch] = useState(search);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounceSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);


  const fetchProducts = async () => {
    try {
      const endpoint = user.role === "admin" ? "/api/product/admin-products" : "/api/product/seller-products";
      const { data } = await api.get(endpoint, {
        params: {
          search: debounceSearch,
          page
        }
      })
      // console.log(data);
      if (data.success) {
        setProducts(data.products)
        setTotalProducts(data.totalProducts)
        setTotalPages(data.totalPages)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [debounceSearch, page, user.role])

  const toggleStock = async (id, inStock) => {
    try {
      const {data} = await api.patch("/api/product/stock", {id, inStock});
      if (data.success) {
        toast.success(data.message);
        fetchProducts();
      }else{
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }


  return (
    <div className="no-scrollbar flex-1 h-[95vh] overflow-y-scroll flex flex-col justify-between">
      <div className="w-full md:p-10 p-4">
        <div className="flex items-center justify-between pb-4">
          <h2 className="text-lg font-medium">
            {user.role === "admin" ? "All Products" : "My Products"}
          </h2>

          {user.role === "admin" && (
            <div className="relative w-full max-w-sm">
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
              />

              <img src={assets.search_icon} alt="search_icon" className="absolute left-3 top-3" />
            </div>
          )}
        </div>

        <div className="flex flex-col items-center max-w-5xl w-full rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full table-auto">
            <thead className="bg-gray-50 text-gray-700 text-sm uppercase tracking-wide">
              <tr>
                <th className="px-6 py-4 text-left font-semibold">Product</th>
                <th className="px-6 py-4 text-left font-semibold">Category</th>
                <th className="px-6 py-4 text-left font-semibold hidden md:table-cell">
                  Selling Price
                </th>
                <th className="px-6 py-4 text-left font-semibold">In Stock</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-600 divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-gray-400">
                    No products found
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr
                    key={product._id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <img
                          src={product.image?.[0]}
                          alt={product.name}
                          className="w-14 h-14 object-cover rounded-lg border"
                        />
                        <span className="font-medium text-gray-800 truncate max-w-37.5">
                          {product.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="px-3 py-1 text-xs font-medium bg-gray-100 rounded-full">
                        {product.category}
                      </span>
                    </td>

                    <td className="px-6 py-4 hidden md:table-cell font-semibold text-gray-800">
                      {currency}{product.offerPrice}
                    </td>

                    <td className="px-6 py-4">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={product.inStock}
                          onChange={() => toggleStock(product._id, !product.inStock)}
                        />
                        <div className="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-primary transition-colors duration-200"></div>
                        <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 peer-checked:translate-x-5"></div>
                      </label>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {user.role === "admin" && totalPages > 1 && (
          <div className="flex justify-center items-center gap-3 mt-6">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1 border rounded disabled:opacity-40"
            >
              Prev
            </button>

            <span className="text-sm">
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1 border rounded disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductList
