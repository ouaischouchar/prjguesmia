package com.eevent.event.repository;

import com.eevent.event.model.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {

    @Query("""
            SELECT e FROM Event e
            WHERE (:keyword IS NULL OR
                  lower(e.title) LIKE lower(concat('%', :keyword, '%')) OR
                  lower(e.description) LIKE lower(concat('%', :keyword, '%')) OR
                  lower(e.location) LIKE lower(concat('%', :keyword, '%')))
            ORDER BY e.startDate
            """)
    List<Event> search(@Param("keyword") String keyword);

    List<Event> findByOrganizerId(Long organizerId);
}
