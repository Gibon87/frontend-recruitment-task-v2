// usePriceCalculation Hook
// Marcus: "This hook handles async price fetching. A bit janky but works."

import { useState, useEffect, useCallback, useRef } from 'react';
import type { Configuration, Product, PriceBreakdown, PriceResponse } from '../components/ProductConfigurator/types';
import { calculatePrice } from '../services/api';

interface UsePriceCalculationResult {
  price: PriceBreakdown | null;
  formattedTotal: string;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Custom hook for managing price calculation
 */
export function usePriceCalculation(
  config: Configuration | null,
  product: Product
): UsePriceCalculationResult {
  const [price, setPrice] = useState<PriceBreakdown | null>(null);
  const [formattedTotal, setFormattedTotal] = useState<string>('$0.00');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Track the latest request timestamp
  const latestRequestRef = useRef<number>(0);

  const fetchPrice = useCallback(async () => {
    if (!config) {
      setPrice(null);
      setFormattedTotal('$0.00');
      return;
    }

    setIsLoading(true);
    setError(null);

    const requestTime = Date.now();
    latestRequestRef.current = requestTime;

    try {
      const response: PriceResponse = await calculatePrice(config, product, requestTime);

      if (response.timestamp >= latestRequestRef.current) {
        console.log(`[Price] Received latest response (#${response.timestamp})`);
        setPrice(response.breakdown);
        setFormattedTotal(response.formattedTotal);
        setError(null);
      } else {
        console.warn(`[Price] Ignored out-of-order response (received #${response.timestamp}, current #${latestRequestRef.current})`);
      }

    } catch {
      // Only set error if this is still the latest request
      if (requestTime === latestRequestRef.current) {
        setError('ERR_PRICE_CALC_FAILED');
        setPrice(null);
      }
    } finally {
      if (requestTime === latestRequestRef.current) {
        setIsLoading(false);
      }
    }
  }, [config, product]);

  // Fetch price when config changes
  useEffect(() => {
    let isCancelled = false;

    const executeFetch = async () => {
      if (!config) {
        setPrice(null);
        setFormattedTotal('$0.00');
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const requestTime = Date.now();
        const response: PriceResponse = await calculatePrice(config, product, requestTime);

        if (!isCancelled) {
          console.log(`[Price] Accepted result for request: ${response.timestamp}`);
          setPrice(response.breakdown);
          setFormattedTotal(response.formattedTotal);
          setError(null);
        } else {
          console.warn(`[Price] Ignored stale result: ${response.timestamp}`);
        }
      } catch (err) {
        if (!isCancelled) {
          setError('ERR_PRICE_CALC_FAILED');
          setPrice(null);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    executeFetch();


    return () => {
      isCancelled = true;
    };
  }, [config?.selections, config?.addOns, config?.quantity, product]);

  return {
    price,
    formattedTotal,
    isLoading,
    error,
    refetch: fetchPrice,
  };
}

/**
 * Debounced version of price calculation
 */
export function useDebouncedPriceCalculation(
  config: Configuration | null,
  product: Product,
  delay: number = 300
): UsePriceCalculationResult {
  const [price, setPrice] = useState<PriceBreakdown | null>(null);
  const [formattedTotal, setFormattedTotal] = useState<string>('$0.00');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRequestRef = useRef<number>(0);
  const configRef = useRef(config);

  useEffect(() => {
    // Clear any pending timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (!config) {
      setPrice(null);
      setFormattedTotal('$0.00');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const requestTime = Date.now();
    latestRequestRef.current = requestTime;

    timeoutRef.current = setTimeout(async () => {
      try {
        console.log(`[Price-Debounced] Executing debounced price fetch for config:`, configRef.current);
        const response = await calculatePrice(configRef.current!, product, requestTime);

        if (response.timestamp >= latestRequestRef.current) {
          console.log(`[Price-Debounced] Received latest response (#${response.timestamp})`);
          setPrice(response.breakdown);
          setFormattedTotal(response.formattedTotal);
          setError(null);
        } else {
          console.warn(`[Price-Debounced] Ignored out-of-order response (received #${response.timestamp}, current #${latestRequestRef.current})`);
        }
      } catch {
        if (requestTime === latestRequestRef.current) {
          console.error(`[Price-Debounced] Error fetching price for config:`, configRef.current);
          setError('ERR_PRICE_CALC_FAILED');
          setPrice(null);
        }
      } finally {
        if (requestTime === latestRequestRef.current) {
          setIsLoading(false);
        }
      }
    }, delay);

    configRef.current = config;

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [config, product, delay]);

  const refetch = useCallback(() => {
    if (config) {
      setIsLoading(true);
      calculatePrice(config, product)
        .then(response => {
          setPrice(response.breakdown);
          setFormattedTotal(response.formattedTotal);
          setError(null);
        })
        .catch(() => {
          setError('ERR_PRICE_CALC_FAILED');
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [config, product]);

  return {
    price,
    formattedTotal,
    isLoading,
    error,
    refetch,
  };
}
