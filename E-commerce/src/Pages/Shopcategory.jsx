
import React, { useContext } from 'react';
import './CSS/Shopcategory.css';
import { ShopContext } from '../Context/ShopContext';
import dropdown_icon from '../Components/Assets/dropdown_icon.png';
import Item from '../Components/Item/Item';

const Shopcategory = (props) => {
  const { all_product } = useContext(ShopContext);
  const categoryProducts = all_product.filter(
    (item) => item.category?.toLowerCase() === props.category.toLowerCase()
  );

  return (
    <div className="shop-category">
      <img
        className="shopcategory-banner"
        src={props.banner}
        alt="Category Banner"
      />

      <div className="shopcategory-indexSort">
        <p>
          <span>Showing 1-{categoryProducts.length}</span> out of {categoryProducts.length} products
        </p>

        <div className="shopcategory-sort">
          Sort by <img src={dropdown_icon} alt="Sort" />
        </div>
      </div>

      <div className="shopcategory-products">
        {categoryProducts.map((item) => (
          <Item
            key={item.id}
            id={item.id}
            name={item.name}
            image={item.image}
            new_price={item.new_price}
            old_price={item.old_price}
          />
        ))}
      </div>

      <div className="shopcategory-loadmore">
        Explore more
      </div>
    </div>
  );
};

export default Shopcategory;
