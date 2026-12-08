import { useContext, useState } from 'react'
import './ProductDisplay.css'
import star_icon from "../Assets/star_icon.png";
import star_dull_icon from "../Assets/star_dull_icon.png";
import { ShopContext } from '../../Context/ShopContext';
import { formatUSD } from '../../utils/currency';

const sizes = ['S', 'M', 'L', 'XL', 'XXL'];

const ProductDisplay = (props) => {
    const {product} = props;
    const {addToCart} = useContext(ShopContext);
    const [selectedSize, setSelectedSize] = useState('M');

  return (
    <div className="productdisplay">
        <div className="productdisplay-left">
            <div className="productdisplay-img-list">
                <img src={product.image} alt=""  />
                <img src={product.image} alt=""  />
                <img src={product.image} alt=""  />
                <img src={product.image} alt=""  />

         </div>
         <div className="productdisplay-img">
            <img className='productdisplay-main-img' src={product.image} alt="" />
         </div>
        </div>
        <div className="productdisplay-right">
            <h1>{product.name}</h1>
            <div className="productdisplay-right-stars">
                <img src={star_icon} alt="" />
                <img src={star_icon} alt="" />
                <img src={star_icon} alt="" />
                <img src={star_dull_icon} alt="" />
                <p>(122)</p>
            </div>
            <div className="productdisplay-right-prices">
                <div className="productdisplay-right-price-old">{formatUSD(product.old_price)}</div>
                <div className="productdisplay-right-price-new">{formatUSD(product.new_price)}</div>
            </div>
            <div className="productdisplay-right-description">
                A lightweight, usually knitted, pullover shirt, close-fitting and will
                a round neckline and short sleeves, worn as an undershirt or outer garment.
            </div>
            <div className="productdisplay-right-size">
                <h1>Select Size</h1>
                <div className="productdisplay-right-sizes">
                    {sizes.map((size) => (
                        <button
                            key={size}
                            type="button"
                            className={selectedSize === size ? 'selected' : ''}
                            aria-pressed={selectedSize === size}
                            onClick={() => setSelectedSize(size)}
                        >
                            {size}
                        </button>
                    ))}
                </div>
                <p className="selected-size-label">Selected size: {selectedSize}</p>
            </div>
            <button onClick={() => addToCart(product.id, selectedSize)}>Add to cart</button>
            <p className='productdisplay-right-category'><span>Category :</span> Women, T-Shirt,Crop Top</p>
                        <p className='productdisplay-right-category'><span>Tags :</span> Modern,Latest</p>

        </div>
    </div>
  )
}

export default ProductDisplay;
