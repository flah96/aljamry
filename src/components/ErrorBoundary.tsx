import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'حدث خطأ غير متوقع أثناء عرض الصفحة.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Sudnoya UI Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="sudnoya-container py-16">
          <div className="clay-surface rounded-[32px] p-8 text-center max-w-xl mx-auto">
            <h1 className="text-2xl font-bold text-[#232D3C] mb-3">
              تعذر تحميل هذا الجزء من الصفحة
            </h1>
            <p className="text-[#67758B] mb-6 leading-relaxed">
              حدّث الصفحة أو عد إلى الرئيسية. إذا استمرت المشكلة تأكد من اتصال الإنترنت.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="btn-jade px-6 py-3 font-semibold text-sm cursor-pointer"
            >
              العودة إلى الرئيسية
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
