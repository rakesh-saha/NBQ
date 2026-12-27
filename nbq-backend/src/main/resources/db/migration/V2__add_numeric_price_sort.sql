ALTER TABLE listings
    ADD COLUMN numeric_price NUMERIC;

UPDATE listings
SET numeric_price = (listing_payload -> 'attributes' ->> 'numericPrice')::NUMERIC
WHERE listing_payload -> 'attributes' ->> 'numericPrice'
      ~ '^[+-]?[0-9]+([.][0-9]+)?([eE][+-]?[0-9]+)?$';
