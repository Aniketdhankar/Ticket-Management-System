import { useState } from 'react';
import './ChatbotResolutionFlow.css';

const ChatbotResolutionFlow = ({ article, onStillNotWorking, onResolved }) => {
  const [showFAQ, setShowFAQ] = useState(false);
  const [expandedStep, setExpandedStep] = useState(0);

  const parseJSON = (jsonString) => {
    try {
      return JSON.parse(jsonString);
    } catch {
      return null;
    }
  };

  const stepsData = parseJSON(article.resolutionSteps) || [];
  const resolutionSteps = stepsData.map((step, idx) =>
    typeof step === 'string'
      ? { step: idx + 1, text: step }
      : { step: step.step || idx + 1, text: step.text || step }
  );
  const faqs = parseJSON(article.faqs) || [];

  return (
    <div className="resolution-flow">
      <div className="article-summary">
        <h4>{article.title}</h4>
        <p className="summary-text">{article.summary}</p>
      </div>

      {/* Resolution Steps */}
      {resolutionSteps.length > 0 && (
        <div className="resolution-steps">
          <h5>📋 Troubleshooting Steps:</h5>
          <div className="steps-list">
            {resolutionSteps.map((step, idx) => (
              <div
                key={idx}
                className={`step-item ${expandedStep === idx ? 'expanded' : ''}`}
              >
                <button
                  className="step-header"
                  onClick={() => setExpandedStep(expandedStep === idx ? -1 : idx)}
                >
                  <span className="step-number">Step {step.step}</span>
                  <span className="step-text">{step.text}</span>
                  <span className="expand-icon">{expandedStep === idx ? '▼' : '▶'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQ Section */}
      {faqs.length > 0 && (
        <div className="faq-section">
          <button
            className="faq-toggle"
            onClick={() => setShowFAQ(!showFAQ)}
          >
            <span>❓ Frequently Asked Questions</span>
            <span className="toggle-icon">{showFAQ ? '▼' : '▶'}</span>
          </button>

          {showFAQ && (
            <div className="faq-items">
              {faqs.map((faq, idx) => (
                <div key={idx} className="faq-item">
                  <p className="faq-question"><strong>Q: {faq.question}</strong></p>
                  <p className="faq-answer">A: {faq.answer}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Resolution Buttons */}
      <div className="resolution-buttons">
        <button className="btn-success" onClick={onResolved}>
          ✓ Issue Resolved
        </button>
        <button className="btn-warning" onClick={onStillNotWorking}>
          ✗ Still Not Working
        </button>
      </div>
    </div>
  );
};

export default ChatbotResolutionFlow;
