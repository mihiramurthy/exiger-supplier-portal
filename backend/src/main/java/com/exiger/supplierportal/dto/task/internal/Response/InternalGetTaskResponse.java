package com.exiger.supplierportal.dto.task.internal.Response;

import lombok.Data;

import java.util.List;

@Data
public class InternalGetTaskResponse {

	private List<InternalTaskItemResponse> items;
	private Long count;
}
