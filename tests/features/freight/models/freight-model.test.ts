import { FreightModel } from '../../../../src/features/freight/models/freight-model';
import { FreightType } from '../../../../src/types/enums';

describe('FreightModel', () => {
  it('should create FreightModel instance with required properties', () => {
    const freight = new FreightModel();
    freight.distance = 360;
    freight.weight = 2.5;
    freight.freightType = FreightType.Normal;
    freight.price = 905;
    freight.originZipCode = '01310100';
    freight.destinationZipCode = '20040002';

    expect(freight.distance).toBe(360);
    expect(freight.weight).toBe(2.5);
    expect(freight.freightType).toBe(FreightType.Normal);
    expect(freight.price).toBe(905);
    expect(freight.originZipCode).toBe('01310100');
    expect(freight.destinationZipCode).toBe('20040002');
  });

  it('should have correct column mappings', () => {
    const freight = new FreightModel();
    freight.id = 1;
    freight.distance = 500;
    freight.weight = 3.0;
    freight.freightType = FreightType.Sedex;
    freight.price = 1510;
    freight.originZipCode = '01310100';
    freight.destinationZipCode = '20040002';
    freight.createdAt = new Date();
    freight.updatedAt = new Date();

    expect(freight.id).toBe(1);
    expect(freight.distance).toBe(500);
    expect(freight.weight).toBe(3.0);
    expect(freight.freightType).toBe(FreightType.Sedex);
    expect(freight.price).toBe(1510);
    expect(freight.originZipCode).toBe('01310100');
    expect(freight.destinationZipCode).toBe('20040002');
    expect(freight.createdAt).toBeInstanceOf(Date);
    expect(freight.updatedAt).toBeInstanceOf(Date);
  });
});
