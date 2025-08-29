import { TestBed } from '@angular/core/testing';

import { ShareMethodService } from './share-method.service';

describe('ShareMethodService', () => {
  let service: ShareMethodService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ShareMethodService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
