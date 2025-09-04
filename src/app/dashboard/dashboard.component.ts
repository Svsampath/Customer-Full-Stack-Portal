import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private http = inject(HttpClient);

  activeSection: 'home' | 'dashboard' | 'finance' | 'profile' = 'home';
  activeTab: 'inquiry' | 'sales' | 'delivery' | 'invoice' | 'payments' | 'memo' | 'overall' | null = null;

  dashboardData: any = null;
  profileData: any = null;
  financeData: any = null;
  inquiryData: any = null;
  invoiceData: any = null;
  agingData: any = null;
  memoData: any = null;
  oveData: any = null;

  customerId: string = localStorage.getItem('customerId') || '';
  showingProfile = false;

  // New filter properties for each table
  filterInquiry: string = '';
  filterSales: string = '';
  filterDelivery: string = '';
  filterInvoice: string = '';
  filterPayments: string = '';
  filterMemos: string = '';
  
  // Backing data for filtering
  private _inquiryData: any = null;
  private _salesData: any = null;
  private _deliveryData: any = null;
  private _invoiceData: any = null;
  private _agingData: any = null;
  private _memoData: any = null;

  ngOnInit() {
    this.showHome();
  }

  showHome() {
    this.activeSection = 'home';
    this.dashboardData = null;
    this.activeTab = null;
    this.financeData = null;
    this.showingProfile = false;
  }

  showCustomerDashboard() {
    this.activeSection = 'dashboard';
    this.dashboardData = null;
    this.activeTab = null;
    this.financeData = null;
    this.showingProfile = false;
  }

  showFinanceSheet() {
    this.activeSection = 'finance';
    this.activeTab = null;
    this.financeData = null;
    this.showingProfile = false;
  }

  showProfile() {
    this.activeSection = 'profile';
    this.showingProfile = true;
    this.http.post<any>('http://localhost:3000/custprofile', {
      customerId: this.customerId
    }).subscribe({
      next: (res) => this.profileData = res,
      error: () => this.profileData = { error: 'Failed to fetch profile data.' }
    });
  }

  fetchInquiries() {
    this.http.post<any>('http://localhost:3000/custinquiry', {
      customerId: this.customerId
    }).subscribe({
      next: (res) => {
        this._inquiryData = res;
        this.inquiryData = this._inquiryData;
        console.log('📥 Inquiry Data:', this.inquiryData);
        this.activeTab = 'inquiry';
      },
      error: () => {
        this._inquiryData = [];
        this.inquiryData = [];
        this.activeTab = 'inquiry';
      }
    });
  }

  fetchSalesOrders() {
    this.http.post<any>('http://localhost:3000/custsales', {
      customerId: this.customerId
    }).subscribe({
      next: (res) => {
        this._salesData = res;
        this.dashboardData = this._salesData;
        this.activeTab = 'sales';
      },
      error: () => {
        this._salesData = [];
        this.dashboardData = [];
        this.activeTab = 'sales';
      }
    });
  }

  fetchDeliveries() {
    this.http.post<any>('http://localhost:3000/custdelivery', {
      customerId: this.customerId
    }).subscribe({
      next: (res) => {
        this._deliveryData = res;
        this.dashboardData = this._deliveryData;
        this.activeTab = 'delivery';
      },
      error: () => {
        this._deliveryData = [];
        this.dashboardData = [];
        this.activeTab = 'delivery';
      }
    });
  }

  fetchFinanceSheet() {
    this.http.post<any>('http://localhost:3000/custfinance', {
      customerId: this.customerId
    }).subscribe({
      next: (res) => this.financeData = res,
      error: () => this.financeData = { error: 'Failed to fetch financial data.' }
    });
  }

  fetchInvoiceDetails() {
    this.http.post<any>('http://localhost:3000/custinvoicelist', {
      customerId: this.customerId
    }).subscribe({
      next: (res) => {
        this._invoiceData = res;
        this.invoiceData = this._invoiceData;
        console.log('📥 Invoice Data:', this.invoiceData);
        this.activeTab = 'invoice';
      },
      error: () => {
        this._invoiceData = [];
        this.invoiceData = [];
        this.activeTab = 'invoice';
      }
    });
  }

  fetchPaymentsAging() {
    this.http.post<any>('http://localhost:3000/custaging', {
      customerId: this.customerId
    }).subscribe({
      next: (res) => {
        this._agingData = res;
        this.agingData = this._agingData;
        console.log('📥 Aging Data:', this.agingData);
        this.activeTab = 'payments';
      },
      error: () => {
        this._agingData = [];
        this.agingData = [];
        this.activeTab = 'payments';
      }
    });
  }

  fetchCreditDebitMemos() {
    this.http.post<any>('http://localhost:3000/custmemos', {
      customerId: this.customerId
    }).subscribe({
      next: (res) => {
        this._memoData = res;
        this.memoData = this._memoData;
        this.activeTab = 'memo';
      },
      error: () => {
        this._memoData = [];
        this.memoData = [];
        this.activeTab = 'memo';
      }
    });
  }

  fetchOverallSales() {
    this.http.post<any>('http://localhost:3000/custoverallsales', {
      customerId: this.customerId
    }).subscribe({
      next: (res) => {
        console.log('📥 Overall Sales Response:', res);
        this.oveData = res;
        this.activeTab = 'overall';
      },
      error: (err) => {
        console.error('❌ Error fetching overall sales:', err);
        this.oveData = null;
        this.activeTab = 'overall';
      }
    });
  }

  // New filter methods
  filterInquiries() {
    if (!this.filterInquiry || !this._inquiryData) {
      this.inquiryData = this._inquiryData;
      return;
    }
    const searchTerm = this.filterInquiry.toLowerCase();
    this.inquiryData = this._inquiryData.filter((item: any) =>
      Object.values(item).some(val =>
        val && val.toString().toLowerCase().includes(searchTerm)
      )
    );
  }

  filterSalesOrders() {
    if (!this.filterSales || !this._salesData) {
      this.dashboardData = this._salesData;
      return;
    }
    const searchTerm = this.filterSales.toLowerCase();
    this.dashboardData = this._salesData.filter((item: any) =>
      Object.values(item).some(val =>
        val && val.toString().toLowerCase().includes(searchTerm)
      )
    );
  }

  filterDeliveries() {
    if (!this.filterDelivery || !this._deliveryData) {
      this.dashboardData = this._deliveryData;
      return;
    }
    const searchTerm = this.filterDelivery.toLowerCase();
    this.dashboardData = this._deliveryData.filter((item: any) =>
      Object.values(item).some(val =>
        val && val.toString().toLowerCase().includes(searchTerm)
      )
    );
  }

  filterInvoices() {
    if (!this.filterInvoice || !this._invoiceData) {
      this.invoiceData = this._invoiceData;
      return;
    }
    const searchTerm = this.filterInvoice.toLowerCase();
    this.invoiceData = this._invoiceData.filter((item: any) =>
      Object.values(item).some(val =>
        val && val.toString().toLowerCase().includes(searchTerm)
      )
    );
  }

  filterPaymentsAging() {
    if (!this.filterPayments || !this._agingData) {
      this.agingData = this._agingData;
      return;
    }
    const searchTerm = this.filterPayments.toLowerCase();
    this.agingData = this._agingData.filter((item: any) =>
      Object.values(item).some(val =>
        val && val.toString().toLowerCase().includes(searchTerm)
      )
    );
  }

  filterCreditDebitMemos() {
    if (!this.filterMemos || !this._memoData) {
      this.memoData = this._memoData;
      return;
    }
    const searchTerm = this.filterMemos.toLowerCase();
    this.memoData = this._memoData.filter((item: any) =>
      Object.values(item).some(val =>
        val && val.toString().toLowerCase().includes(searchTerm)
      )
    );
  }

  previewInvoice(vbeln: string) {
    this.http.post('http://localhost:3000/custinvoicefile', {
      customerId: this.customerId,
      vbeln: vbeln
    }, { responseType: 'arraybuffer' }).subscribe(
      (res) => {
        const blob = new Blob([res], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
      },
      (err) => {
        console.error('Preview failed', err);
        alert('Unable to preview invoice.');
      }
    );
  }

  downloadInvoice(vbeln: string) {
    this.http.post('http://localhost:3000/custinvoicefile', {
      customerId: this.customerId,
      vbeln: vbeln
    }, { responseType: 'arraybuffer' }).subscribe(
      (res) => {
        const blob = new Blob([res], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Invoice_${vbeln}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      (err) => {
        console.error('Download failed', err);
        alert('Unable to download invoice.');
      }
    );
  }

  logout() {
    localStorage.clear();
    location.href = '/';
  }
}