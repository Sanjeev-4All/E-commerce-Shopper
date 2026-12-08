import './Item.css';
import { Link } from 'react-router-dom';
import { formatUSD } from '../../utils/currency';

const Item = (props) => {
  return (
    <div className="item">
      <Link to={`/product/${props.id}`} onClick={() => window.scrollTo(0, 0)}>
        <img src={props.image} alt={props.name} />
      </Link>
      <p>{props.name}</p>
      <div className="item-prices">
        <div className="item-price-new">{formatUSD(props.new_price)}</div>
        <div className="item-price-old">{formatUSD(props.old_price)}</div>
      </div>
    </div>
  );
};

export default Item;
