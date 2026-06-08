//components/utils/inputs/CodeInput.js
import React from 'react';

const CodeInput = ({ code, setCode, idPrefix = 'code-input' }) => {
  const handleCodeChange = (e, index) => {
    const value = e.target.value;
    if (!/^\d?$/.test(value)) return;
    let updated = code.split('');
    while (updated.length < 6) updated.push('');
    updated[index] = value; 
    setCode(updated.join(''));
    if (value && index < 5) {
      const next = document.getElementById(`${idPrefix}-${index + 1}`);
      if (next) next.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prev = document.getElementById(`${idPrefix}-${index - 1}`);
      if (prev) prev.focus();
    }
  };

  return (
    <div className="code-input-container">
      {Array(6).fill().map((_, index) => (
        <input
          key={index}
          id={`${idPrefix}-${index}`}
          type="text"
          maxLength="1"
          value={code[index] || ''}
          onChange={(e) => handleCodeChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
        />
      ))}
    </div>
  );
};

export default CodeInput;
