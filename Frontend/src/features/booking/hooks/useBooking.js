import { useCallback, useContext } from "react";
import { BookingContext } from "../context/booking.context";
import {
  createBooking,
  getBookings,
  getBookingById,
  reviewBooking,
  cancelBooking,
  completeBooking,
} from "../services/booking.service";

export const useBooking = () => {
  const context = useContext(BookingContext);

  if (!context) {
    throw new Error("useBooking must be used within BookingContextProvider");
  }

  const {
    bookings,
    booking,
    loading,
    error,
    setBooking,
    setBookings,
    setLoading,
    setError,
  } = context;

  const handleGetBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getBookings();
      setBookings(response.data);

      return response;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch bookings");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setBookings, setError, setLoading]);

  const handleGetBookingById = useCallback(
    async (id) => {
      try {
        setLoading(true);
        setError(null);

        const response = await getBookingById(id);
        setBooking(response.data);

        return response;
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch booking");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [setBooking, setError, setLoading],
  );

  const handleCreateBooking = useCallback(
    async (bookingData) => {
      try {
        setLoading(true);
        setError(null);

        const response = await createBooking(bookingData);
        await handleGetBookings();

        return response;
      } catch (err) {
        setError(err.response?.data?.message || "Failed to create booking");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [handleGetBookings, setError, setLoading],
  );

  const handleReviewBooking = useCallback(
    async (id, status, rejectionReason = "") => {
      try {
        setLoading(true);
        setError(null);

        const response = await reviewBooking(id, status, rejectionReason);
        await handleGetBookings();

        return response;
      } catch (err) {
        setError(err.response?.data?.message || "Failed to review booking");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [handleGetBookings, setError, setLoading],
  );

  const handleCancelBooking = useCallback(
    async (id) => {
      try {
        setLoading(true);
        setError(null);

        const response = await cancelBooking(id);
        await handleGetBookings();

        return response;
      } catch (err) {
        setError(err.response?.data?.message || "Failed to cancel booking");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [handleGetBookings, setError, setLoading],
  );

  const handleCompleteBooking = useCallback(
    async (id) => {
      try {
        setLoading(true);
        setError(null);

        const response = await completeBooking(id);
        await handleGetBookings();

        return response;
      } catch (err) {
        setError(err.response?.data?.message || "Failed to complete booking");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [handleGetBookings, setError, setLoading],
  );

  return {
    handleGetBookings,
    handleGetBookingById,
    handleCreateBooking,
    handleReviewBooking,
    handleCancelBooking,
    handleCompleteBooking,
    booking,
    bookings,
    loading,
    error,
  };
};
