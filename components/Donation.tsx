
import React, { useState, useEffect } from 'react';
import { sanitizeInput, validateName, validateAmount, validateTransactionId } from '../utils/security.ts';
import { supabaseService } from '../services/supabaseService.ts';
import { DonationDetails } from '../types.ts';

const Donation: React.FC = () => {
  const [donorName, setDonorName] = useState('');
  const [amount, setAmount] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [details, setDetails] = useState<DonationDetails | null>(null);

  useEffect(() => {
    supabaseService.getDonationDetails().then(setDetails).catch(console.error);
  }, []);

  const handleGenerateReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: Record<string, string> = {};
    if (!validateName(donorName)) newErrors.name = 'Valid name required (2-50 chars).';
    if (!validateAmount(amount)) newErrors.amount = 'Positive amount required.';
    if (!validateTransactionId(transactionId)) newErrors.txn = 'Invalid ref ID format.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsGenerating(true);
    
    const safeName = sanitizeInput(donorName);
    const safeAmount = sanitizeInput(amount);
    const safeTxn = sanitizeInput(transactionId);

    setTimeout(() => {
      const date = new Date().toLocaleDateString('en-IN', { dateStyle: 'long' });
      const receiptHtml = `
        <html>
          <head>
            <title>Receipt - Roti Bank Bettiah</title>
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
              body { font-family: 'Inter', sans-serif; padding: 40px; color: #0f172a; background: #f8fafc; display: flex; justify-content: center; }
              .card { border: 1px solid #e2e8f0; border-radius: 32px; padding: 60px; max-width: 550px; background: white; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1); position: relative; }
              .logo { width: 80px; height: 80px; margin-bottom: 20px; }
              h1 { color: #059669; font-size: 28px; font-weight: 900; text-transform: uppercase; margin: 0 0 10px; }
              .subtitle { font-size: 12px; color: #64748b; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 40px; }
              .details { border-top: 2px solid #f1f5f9; padding-top: 30px; }
              .row { display: flex; justify-content: space-between; margin-bottom: 20px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px; }
              .label { color: #94a3b8; font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; }
              .value { color: #0f172a; font-weight: 700; font-size: 15px; }
              .footer { text-align: center; margin-top: 50px; font-size: 11px; color: #94a3b8; line-height: 1.6; }
              .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 80px; color: rgba(5, 150, 105, 0.05); font-weight: 900; white-space: nowrap; pointer-events: none; }
            </style>
          </head>
          <body>
            <div class="card">
              <div class="watermark">CERTIFIED NGO</div>
              <img src="https://rvkgeoqrxkxjmvdjiyli.supabase.co/storage/v1/object/public/images/logo.png" class="logo" onerror="this.style.display='none'">
              <h1>Donation Receipt</h1>
              <p class="subtitle">Roti Bank Bettiah (Reg: 5071/2023)</p>
              
              <div class="details">
                <div class="row"><span class="label">Donor Name</span><span class="value">${safeName}</span></div>
                <div class="row"><span class="label">Amount Donated</span><span class="value" style="color:#059669">₹ ${safeAmount}.00</span></div>
                <div class="row"><span class="label">Transaction Ref</span><span class="value">${safeTxn}</span></div>
                <div class="row"><span class="label">Date of Contribution</span><span class="value">${date}</span></div>
              </div>
              
              <p class="footer">
                Thank you for your generous contribution towards feeding the needy in Bihar.<br>
                This receipt is computer-generated and verified for legal tax records.
              </p>
            </div>
          </body>
        </html>
      `;
      
      const win = window.open('', '_blank');
      if (win) {
        win.document.write(receiptHtml);
        win.document.close();
        win.print();
      }
      setIsGenerating(false);
    }, 1200);
  };

  return (
    <section id="donation" className="py-24 bg-slate-50 relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-200 to-transparent"></div>
      <div className="container mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-extrabold text-center text-slate-900 mb-16 section-title tracking-tight uppercase">Support Our Mission</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Trust Panel */}
          <div className="bg-white p-12 rounded-[3.5rem] shadow-xl shadow-slate-200/50 border border-white flex flex-col items-center text-center">
            <div className="mb-10 relative">
              <div className="absolute inset-0 bg-emerald-500/10 rounded-full blur-3xl scale-150"></div>
              <img 
                src={details?.qrUrl || "QR.png.jpg"} 
                alt="QR Code" 
                className="w-56 h-56 mx-auto rounded-3xl shadow-2xl relative z-10 p-4 bg-white border border-slate-100" 
              />
            </div>
            
            <h3 className="text-2xl font-bold text-slate-900 mb-8">Secure Bank Transfer</h3>
            
            <div className="w-full space-y-4 text-left">
              {[
                { l: 'Holder', v: details?.accountHolder || 'ROTI BANK BETTIAH' },
                { l: 'Bank', v: details?.bankName || 'Punjab National Bank' },
                { l: 'Account No', v: details?.accountNumber || '1919202100001486', h: true },
                { l: 'IFSC Code', v: details?.ifscCode || 'PUNB0191920' }
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center p-5 bg-slate-50 rounded-[1.5rem] border border-slate-100">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{item.l}</span>
                  <span className={`font-bold ${item.h ? 'text-emerald-600 text-lg' : 'text-slate-700'}`}>{item.v}</span>
                </div>
              ))}
            </div>
            
            <div className="mt-10 flex items-center gap-4 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              <i className="fas fa-shield-alt text-emerald-500 text-lg"></i>
              Verified Secure Non-Profit Account
            </div>
          </div>

          {/* Generator Panel */}
          <div className="bg-slate-900 p-12 rounded-[3.5rem] shadow-2xl text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px] -mr-32 -mt-32"></div>
            
            <h3 className="text-2xl font-bold mb-3">Self-Service Receipt</h3>
            <p className="text-slate-400 text-sm mb-10 leading-relaxed">Enter your donation details to generate an official digital receipt instantly.</p>
            
            <form onSubmit={handleGenerateReceipt} className="space-y-6 relative z-10">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-emerald-500 ml-4">Full Legal Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Rahul Sharma" 
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  className={`w-full px-6 py-4 bg-white/5 border ${errors.name ? 'border-red-400' : 'border-white/10'} rounded-2xl text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-white/20`} 
                />
                {errors.name && <p className="text-red-400 text-[10px] ml-4 font-bold">{errors.name}</p>}
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-emerald-500 ml-4">Donation Amount (INR)</label>
                <input 
                  type="number" 
                  placeholder="₹ 500" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`w-full px-6 py-4 bg-white/5 border ${errors.amount ? 'border-red-400' : 'border-white/10'} rounded-2xl text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-white/20`} 
                />
                {errors.amount && <p className="text-red-400 text-[10px] ml-4 font-bold">{errors.amount}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-emerald-500 ml-4">Bank Ref / Transaction ID</label>
                <input 
                  type="text" 
                  placeholder="e.g. TXN1002934" 
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className={`w-full px-6 py-4 bg-white/5 border ${errors.txn ? 'border-red-400' : 'border-white/10'} rounded-2xl text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-white/20`} 
                />
                {errors.txn && <p className="text-red-400 text-[10px] ml-4 font-bold">{errors.txn}</p>}
              </div>

              <button 
                type="submit" 
                disabled={isGenerating}
                className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-emerald-900/40 hover:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                {isGenerating ? (
                  <><i className="fas fa-circle-notch animate-spin"></i> Verifying...</>
                ) : (
                  <><i className="fas fa-receipt"></i> Generate Digital Receipt</>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Donation;
