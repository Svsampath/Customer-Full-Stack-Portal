import { TestBed } from '@angular/core/testing';

import { CustomerInquiryService } from './customer-inquiry.service';

describe('CustomerInquiryService', () => {
  let service: CustomerInquiryService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CustomerInquiryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
