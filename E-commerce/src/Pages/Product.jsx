import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { ShopContext } from '../Context/ShopContext'
import { useParams } from 'react-router-dom'
import Breadcrums from '../Components/Breadcrums/Breadcrums'
import ProductDisplay from '../Components/ProductDisplay/ProductDisplay'
import DescriptionBox from '../Components/DescriptionBox/DescriptionBox'
import RelatedProducts from '../Components/RelatedProducts/RelatedProducts'

 const Product = () => {
    const {all_product} = useContext(ShopContext)
    const {productId} = useParams();
    const product= all_product.find((e)=> e.id === Number(productId));
    if (!product) {
      return <div className="product-not-found"><h1>Product not found</h1><Link to="/">Continue shopping</Link></div>;
    }
  return (
    <div>
      <Breadcrums product={product}/>
      <ProductDisplay product= {product}/>
      <DescriptionBox/>
      <RelatedProducts/>
    </div>
  )
}

export default Product;
