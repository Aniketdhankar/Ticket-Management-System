import './ChatbotTicketConfirmation.css';

const ChatbotTicketConfirmation = ({ ticket, onDone }) => {
  return (
    <div className="ticket-confirmation">
      <div className="confirmation-header">
        <span className="success-icon">✅</span>
        <h4>Ticket Created Successfully!</h4>
      </div>

      <div className="ticket-details">
        <div className="detail-row">
          <span className="detail-label">Ticket ID:</span>
          <span className="detail-value">#{ticket.ticketId}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Issue:</span>
          <span className="detail-value">{ticket.ticketTitle}</span>
        </div>
      </div>

      <div className="confirmation-message">
        <p>
          A support ticket has been created and assigned to the appropriate team.
          You can track the status in your <strong>Tickets</strong> page.
        </p>
      </div>

      <div className="confirmation-button">
        <button className="btn-primary" onClick={onDone}>
          Done
        </button>
      </div>
    </div>
  );
};

export default ChatbotTicketConfirmation;
