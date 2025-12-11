import React, { useState, useEffect } from 'react';
import { History, Delete, X, Divide, Minus, Plus, Equal, Percent } from 'lucide-react';

const App = () => {
  const [current, setCurrent] = useState('0');
  const [previous, setPrevious] = useState('');
  const [operation, setOperation] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [overwrite, setOverwrite] = useState(false);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key;
      
      if (/\d/.test(key)) {
        handleNumber(key);
      } else if (key === '.') {
        handleDecimal();
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault(); // Prevent form submission behavior if any
        handleEqual();
      } else if (key === 'Backspace') {
        handleDelete();
      } else if (key === 'Escape') {
        handleClear();
      } else if (['+', '-', '*', '/'].includes(key)) {
        const opMap = { '*': '×', '/': '÷', '+': '+', '-': '-' };
        handleOperation(opMap[key]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [current, previous, operation, overwrite]);

  const handleNumber = (num) => {
    if (overwrite) {
      setCurrent(num);
      setOverwrite(false);
    } else {
      setCurrent(current === '0' ? num : current + num);
    }
  };

  const handleDecimal = () => {
    if (overwrite) {
      setCurrent('0.');
      setOverwrite(false);
      return;
    }
    if (!current.includes('.')) {
      setCurrent(current + '.');
    }
  };

  const handleOperation = (op) => {
    if (current === '') return;
    if (previous !== '') {
      const result = calculate(previous, current, operation);
      setPrevious(result);
      setCurrent(result); // Show intermediate result
      setOverwrite(true); // Next number starts fresh
    } else {
      setPrevious(current);
      setOverwrite(true);
    }
    setOperation(op);
  };

  const calculate = (a, b, op) => {
    const num1 = parseFloat(a);
    const num2 = parseFloat(b);
    if (isNaN(num1) || isNaN(num2)) return '';

    let result = 0;
    switch (op) {
      case '+': result = num1 + num2; break;
      case '-': result = num1 - num2; break;
      case '×': result = num1 * num2; break;
      case '÷': 
        if (num2 === 0) return 'Error';
        result = num1 / num2; 
        break;
      case '%': result = num1 % num2; break;
      default: return b;
    }
    
    // Handle floating point errors
    return Math.round(result * 100000000) / 100000000 + '';
  };

  const handleEqual = () => {
    if (!operation || !previous) return;
    
    const result = calculate(previous, current, operation);
    
    // Add to history
    const newHistoryItem = `${previous} ${operation} ${current} = ${result}`;
    setHistory(prev => [newHistoryItem, ...prev].slice(0, 10)); // Keep last 10
    
    setCurrent(result);
    setPrevious('');
    setOperation(null);
    setOverwrite(true);
  };

  const handleClear = () => {
    setCurrent('0');
    setPrevious('');
    setOperation(null);
    setOverwrite(false);
  };

  const handleDelete = () => {
    if (overwrite) {
      setCurrent('0');
      setOverwrite(false);
      return;
    }
    if (current.length === 1 || current === 'Error') {
      setCurrent('0');
    } else {
      setCurrent(current.slice(0, -1));
    }
  };

  const handlePercent = () => {
    const val = parseFloat(current);
    setCurrent((val / 100).toString());
  };

  const handleToggleSign = () => {
    const val = parseFloat(current);
    if (val === 0) return;
    setCurrent((val * -1).toString());
  };

  // Button Component
  const Button = ({ children, onClick, className = '', variant = 'default' }) => {
    const baseStyle = "h-16 w-16 sm:h-20 sm:w-20 rounded-2xl flex items-center justify-center text-2xl font-medium transition-all duration-200 active:scale-95 shadow-sm";
    
    const variants = {
      default: "bg-slate-800 text-white hover:bg-slate-700",
      primary: "bg-indigo-500 text-white hover:bg-indigo-400 shadow-indigo-500/20 shadow-lg",
      secondary: "bg-slate-700 text-cyan-300 hover:bg-slate-600",
      accent: "bg-slate-700 text-rose-400 hover:bg-slate-600",
    };

    return (
      <button 
        onClick={onClick}
        className={`${baseStyle} ${variants[variant]} ${className}`}
      >
        {children}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-sans">
      <div className="relative bg-slate-900 rounded-[2.5rem] p-6 shadow-2xl shadow-black border border-slate-800 w-full max-w-md">
        
        {/* Top Bar */}
        <div className="flex justify-between items-center mb-6 px-2">
          <div className="text-slate-500 text-sm font-medium tracking-wider">CASIO-MOD</div>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className={`p-2 rounded-full transition-colors ${showHistory ? 'text-indigo-400 bg-slate-800' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <History size={20} />
          </button>
        </div>

        {/* Display Area */}
        <div className="mb-8 px-2 flex flex-col items-end justify-end h-32">
          <div className="text-slate-400 text-lg mb-1 h-6 font-light tracking-wide">
            {previous} {operation}
          </div>
          <div className={`text-5xl font-light tracking-tight break-all text-right w-full ${current === 'Error' ? 'text-rose-500' : 'text-white'}`}>
            {current}
          </div>
        </div>

        {/* History Overlay */}
        {showHistory && (
          <div className="absolute top-24 left-6 right-6 bottom-6 bg-slate-800/95 backdrop-blur-sm rounded-2xl z-20 p-4 overflow-y-auto border border-slate-700 shadow-xl animate-in fade-in zoom-in-95 duration-200">
             <div className="flex justify-between items-center mb-4 text-slate-400 text-sm uppercase tracking-wider font-bold">
                <span>History</span>
                <button onClick={() => setHistory([])} className="text-xs hover:text-rose-400">Clear</button>
             </div>
             {history.length === 0 ? (
               <div className="text-center text-slate-500 mt-10">No history yet</div>
             ) : (
               <div className="flex flex-col gap-2">
                 {history.map((item, idx) => (
                   <div key={idx} className="bg-slate-900/50 p-3 rounded-lg text-right text-slate-300 font-mono text-sm border border-slate-700/50">
                     {item}
                   </div>
                 ))}
               </div>
             )}
          </div>
        )}

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-3 sm:gap-4">
          <Button variant="secondary" onClick={handleClear}>AC</Button>
          <Button variant="secondary" onClick={handleToggleSign}>+/-</Button>
          <Button variant="secondary" onClick={handlePercent}><Percent size={24} /></Button>
          <Button variant="accent" onClick={() => handleOperation('÷')}><Divide size={24} /></Button>

          <Button onClick={() => handleNumber('7')}>7</Button>
          <Button onClick={() => handleNumber('8')}>8</Button>
          <Button onClick={() => handleNumber('9')}>9</Button>
          <Button variant="accent" onClick={() => handleOperation('×')}><X size={24} /></Button>

          <Button onClick={() => handleNumber('4')}>4</Button>
          <Button onClick={() => handleNumber('5')}>5</Button>
          <Button onClick={() => handleNumber('6')}>6</Button>
          <Button variant="accent" onClick={() => handleOperation('-')}><Minus size={24} /></Button>

          <Button onClick={() => handleNumber('1')}>1</Button>
          <Button onClick={() => handleNumber('2')}>2</Button>
          <Button onClick={() => handleNumber('3')}>3</Button>
          <Button variant="accent" onClick={() => handleOperation('+')}><Plus size={24} /></Button>

          <Button onClick={() => handleNumber('0')} className="rounded-l-2xl">0</Button>
          <Button onClick={handleDecimal}>.</Button>
          <Button onClick={handleDelete} className="text-rose-400"><Delete size={24} /></Button>
          <Button variant="primary" onClick={handleEqual}><Equal size={24} /></Button>
        </div>
      </div>
    </div>
  );
};

export default App;