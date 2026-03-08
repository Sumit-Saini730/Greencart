import React, { useRef, useState, useEffect } from 'react'
import { assets } from '../assets/assets'
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { toast } from 'react-hot-toast';

function Search() {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);

    const [showSearchBar, setShowSearchBar] = useState(false);
    const searchBarRef = useRef(null);
    const navigate = useNavigate();

    const handleSearchBar = (e) => {
        e.stopPropagation()
        setShowSearchBar(prev => !prev)
        setQuery('')
        setSuggestions([])
    }

    // close when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (searchBarRef.current && !searchBarRef.current.contains(e.target)) {
                setShowSearchBar(false)
                setQuery('')
                setSuggestions([])
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    // fetch suggestions
    useEffect(() => {
        if (!query.trim()) {
            setSuggestions([])
            return
        }

        const timeout = setTimeout(async () => {
            try {

                const { data } = await api.get("/api/product/search", {
                    params: { query }
                })

                if (data.success) {
                    setSuggestions(data.products.slice(0, 5))
                } else {
                    setSuggestions([])
                    toast.error(data.message)
                }

            } catch (error) {
                console.log(error)
                setSuggestions([])
                toast.error(error.message)
            }

        }, 400)

        return () => clearTimeout(timeout)

    }, [query])


    // enter key
    const handleKeyDown = (e) => {
        if (e.key === "Enter" && query.trim()) {
            navigate(`/search?q=${query}`)
            closeSearch()
        }
    }

    const closeSearch = () => {
        setShowSearchBar(false)
        setQuery('')
        setSuggestions([])
    }

    // suggestion click
    const handleSuggestionClick = (id) => {
        navigate(`/search?product=${id}`)
        closeSearch()
    }

    // view all results
    const handleViewAll = () => {
        navigate(`/search?q=${query}`)
        closeSearch()
    }

    return (
        <div ref={searchBarRef}>

            <div onClick={handleSearchBar} className="flex items-center justify-center w-10 h-10 border border-gray-600 rounded-full cursor-pointer transition-all duration-200 ease-in-out hover:border-primary hover:scale-105 hover:bg-primary/10 active:scale-95">
                <img src={assets.search_icon} alt="search" className="w-5 h-5 transition-colors duration-200 group-hover:fill-primary" />
            </div>

            {showSearchBar && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-[90%] sm:w-[80%] lg:w-[70%] bg-white border shadow-md rounded z-50">

                    <div className="flex items-center gap-2 px-4 py-3">
                        <input
                            type="text"
                            placeholder="Search products"
                            autoFocus
                            className="w-full outline-none"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={handleKeyDown}
                        />

                        <img
                            onClick={handleViewAll}
                            src={assets.search_icon}
                            alt="search"
                            className="w-5 h-5 cursor-pointer"
                        />
                    </div>

                    {suggestions.length > 0 && (
                        <div className="max-h-60 overflow-y-auto">

                            {suggestions.map((suggestion) => (
                                <div
                                    key={suggestion._id}
                                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                                    onClick={() => handleSuggestionClick(suggestion._id)}
                                >
                                    {suggestion.name}
                                </div>
                            ))}

                            <div
                                onClick={handleViewAll}
                                className="px-4 py-2 text-primary font-medium cursor-pointer border-t hover:bg-gray-50"
                            >
                                View all results
                            </div>

                        </div>
                    )}

                </div>
            )}
        </div>
    )
}

export default Search