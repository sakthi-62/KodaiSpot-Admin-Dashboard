import "./PageHead.css";

const PageHead = ({ eyebrow, title, sub, action }) => (
  <div className="page-head">
    <div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="sub">{sub}</p></div>
    {action}
  </div>
);

export default PageHead;
