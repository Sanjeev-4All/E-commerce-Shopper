import React from 'react'
import './DescriptionBox.css'

const DescriptionBox = () => {
    return (
        <div className='descriptionbox'>
            <div className="descriptionbox-navigator">
                <div className="descriptionbox-nav-box">Description</div>
                <div className="descriptionbox-nav-box fade">Reviews (122)</div>
            </div>
            <div className="descriptionbox-description">
                <p>
                    An e-commerce website is an online platform that allows businesses to sell products or services directly to customers through the internet. It provides a convenient shopping experience where users can browse product categories, view detailed descriptions, compare prices, add items to a shopping cart, and make secure online payments. A well-designed e-commerce website
                </p>
                <p>
                    Our e-commerce website is designed to provide a seamless and user-friendly online shopping experience. Customers can explore a wide range of products, enjoy secure payment options, track their orders in real time, and receive reliable customer support. With a responsive design and easy navigation, the website ensures smooth shopping on mobile, tablet, and desktop devices.
                </p>
            </div>

        </div>
    )
}

export default DescriptionBox;
