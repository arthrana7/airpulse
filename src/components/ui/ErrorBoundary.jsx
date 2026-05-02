import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';
export default class ErrorBoundary extends Component {
  state = { hasError:false, error:null };
  static getDerivedStateFromError(e){ return { hasError:true, error:e }; }
  render(){
    if(!this.state.hasError) return this.props.children;
    return (
      <div className="card p-8 flex flex-col items-center text-center">
        <AlertTriangle size={32} className="text-rose-500 mb-3"/>
        <p className="font-semibold text-sm t1 mb-1">Something went wrong</p>
        <p className="text-xs t3 mb-4">{this.state.error?.message}</p>
        <button onClick={()=>this.setState({hasError:false})}
          className="px-4 py-1.5 rounded-lg text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 transition-colors">Retry</button>
      </div>
    );
  }
}
