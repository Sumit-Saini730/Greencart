import React, { useState } from 'react'
import { assets } from '../assets/assets'
import api from '../api/api'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const InputField = ({ type, placeholder, name, handleChange, address, required = true }) => (
    <input
        type={type}
        placeholder={placeholder}
        name={name}
        onChange={handleChange}
        value={address[name]}
        required={required}
        className='w-full px-2 py-2.5 border-2 border-gray-500/40 rounded outline-none text-gray-500 focus:border-primary transition'
    />
)

function AddAddress() {

    const navigate = useNavigate();

    const [address, setAddress] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        zipcode: '',
        country: ''
    })

    const handleChange = (e) => {
        const { name, value } = e.target;
        setAddress((prev) => ({ ...prev, [name]: value }))
    }

    const onSubmitHandler = async (e) => {
        e.preventDefault()
        try {
            const {data} = await api.post("/api/address/add", {address});
            if(data.success){
                toast.success(data.message);
                navigate("/cart");
            }else{
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }
    return (
        <div className='mt-16 pb-16'>
            <p className='text-2xl md:text-3xl text-gray-500'>Add Shipping <span className='font-semibold text-primary'>Address</span></p>

            <div className='flex flex-col-reverse md:flex-row justify-between mt-10'>
                <div className='flex-1 max-w-md'>
                    <form onSubmit={onSubmitHandler} className='space-y-3 mt-6 text-sm'>
                        <div className='grid grid-cols-2 gap-4'>
                            <InputField t
                                ype="text"
                                placeholder="First Name"
                                name="firstName"
                                address={address}
                                handleChange={handleChange}
                            />

                            <InputField
                                type="text"
                                placeholder="Last Name"
                                name="lastName"
                                address={address}
                                handleChange={handleChange}
                            />
                        </div>

                        <InputField
                            type="email"
                            placeholder="Email"
                            name="email"
                            address={address}
                            handleChange={handleChange}
                        />

                        <InputField
                            type="text"
                            placeholder="Address Line 1 (House No, Building, Area)"
                            name="addressLine1"
                            address={address}
                            handleChange={handleChange}
                        />

                        <InputField
                            type="text"
                            placeholder="Address Line 2 (Landmark, Optional)"
                            name="addressLine2"
                            address={address}
                            required={false}
                            handleChange={handleChange}
                        />

                        <div className='grid grid-cols-2 gap-4'>
                            <InputField
                                type="text"
                                placeholder="City"
                                name="city"
                                address={address}
                                handleChange={handleChange}
                            />

                            <InputField
                                type="text"
                                placeholder="State"
                                name="state"
                                address={address}
                                handleChange={handleChange}
                            />
                        </div>

                        <div className='grid grid-cols-2 gap-4'>
                            <InputField
                                type="number"
                                placeholder="Zip Code"
                                name="zipcode"
                                address={address}
                                handleChange={handleChange}
                            />

                            <InputField
                                type="text"
                                placeholder="Country"
                                name="country"
                                address={address}
                                handleChange={handleChange}
                            />
                        </div>

                        <InputField
                            type="text"
                            placeholder="Phone"
                            name="phone"
                            address={address}
                            handleChange={handleChange}
                        />

                        <button
                            type='submit'
                            className='w-full mt-5 py-3 text-white bg-primary hover:bg-primary-dull transition-all cursor-pointer rounded-md'
                        >
                            Add Address
                        </button>
                    </form>

                </div>
                <img src={assets.add_address_iamge} alt="add address" className='md:mr-16 mb-16 md:mt-0' />
            </div>
        </div>
    )
}

export default AddAddress