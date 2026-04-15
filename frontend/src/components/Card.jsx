import './Card.css';

const Card = ({ children, className = '', hover = false }) => {
  return (
    <div className={`card ${hover ? 'card-hover' : ''} ${className}`}>
      {children}
    </div>
  );
};

const CardHeader = ({ children, actions, className = '' }) => {
  return (
    <div className={`card-header ${className}`}>
      <div className="card-header-content">
        {children}
      </div>
      {actions && <div className="card-header-actions">{actions}</div>}
    </div>
  );
};

const CardTitle = ({ children, className = '' }) => {
  return <h3 className={`card-title ${className}`}>{children}</h3>;
};

const CardBody = ({ children, className = '' }) => {
  return <div className={`card-body ${className}`}>{children}</div>;
};

const CardFooter = ({ children, className = '' }) => {
  return <div className={`card-footer ${className}`}>{children}</div>;
};

export { Card, CardHeader, CardTitle, CardBody, CardFooter };
export default Card;
