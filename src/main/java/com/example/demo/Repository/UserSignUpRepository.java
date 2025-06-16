package com.example.demo.Repository;

import com.example.demo.Model.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserSignUpRepository extends JpaRepository<User, Long> {

}

