#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""API测试工具 - 用于模拟POST请求并查看返回数据和保存响应"""

import requests
import json
import argparse
import os
import datetime
from typing import Dict, Any, Optional


class ApiTester:
    """API测试工具类，用于发送POST请求并处理响应"""
    
    def __init__(self, base_url: str = "https://api.ahaknow.com"):
        """初始化API测试工具
        
        Args:
            base_url: API的基础URL
        """
        self.base_url = base_url
        self.session = requests.Session()
        # 设置一个通用的User-Agent
        self.session.headers.update({
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        })
    
    def save_json_response(self, data: Dict[str, Any], filename: Optional[str] = None) -> str:
        """将JSON响应保存到文件
        
        Args:
            data: 要保存的JSON数据
            filename: 可选的文件名，如果不提供则自动生成
            
        Returns:
            保存的文件路径
        """
        # 如果没有提供文件名，则生成一个基于时间的文件名
        if not filename:
            timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"json_data/api_response_{timestamp}.json"
            if not os.path.exists("json_data"):
                os.makedirs("json_data")
        
        # 确保文件名有.json扩展名
        if not filename.endswith(".json"):
            filename += ".json"
            
        # 保存JSON数据到文件
        with open(filename, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            
        print(f"\n响应数据已保存到: {os.path.abspath(filename)}")
        return filename
    
    def send_post_request(self, endpoint: str, data: Dict[str, Any], 
                         headers: Optional[Dict[str, str]] = None,
                         save_response: bool = False,
                         save_filename: Optional[str] = None) -> Dict[str, Any]:
        """发送POST请求
        
        Args:
            endpoint: API端点路径
            data: 请求体数据
            headers: 可选的请求头
            save_response: 是否保存响应到文件
            save_filename: 保存响应的文件名
            
        Returns:
            解析后的JSON响应
        """
        url = f"{self.base_url}{endpoint}"
        print(f"\n发送POST请求到: {url}")
        print(f"请求数据: {json.dumps(data, ensure_ascii=False, indent=2)}")
        
        if headers:
            print(f"请求头: {json.dumps(headers, indent=2)}")
        
        try:
            response = self.session.post(url, json=data, headers=headers)
            response.raise_for_status()  # 如果状态码不是200，抛出异常
            
            # 处理 204 No Content 响应
            if response.status_code == 204:
                print(f"\n响应状态码: {response.status_code} (No Content)")
                print("请求成功处理，服务器没有返回内容")
                result = {"success": True, "message": "请求成功"}
                
                # 如果需要保存响应
                if save_response:
                    self.save_json_response(result, save_filename)
                    
                return result
            
            # 尝试解析JSON响应
            try:
                result = response.json()
                print(f"\n响应状态码: {response.status_code}")
                print(f"响应数据: {json.dumps(result, ensure_ascii=False, indent=2)}")
                
                # 如果需要保存响应
                if save_response and result:
                    self.save_json_response(result, save_filename)
                    
                return result
            except json.JSONDecodeError:
                print(f"\n响应状态码: {response.status_code}")
                print(f"响应不是有效的JSON格式: {response.text[:500]}")
                return {"error": "无法解析JSON响应", "text": response.text[:500]}
                
        except requests.exceptions.HTTPError as e:
            print(f"\n请求失败 - HTTP错误: {e}")
            print(f"响应状态码: {e.response.status_code}")
            print(f"响应内容: {e.response.text[:500]}")
            return {"error": f"HTTP错误: {e}"}
        
        except requests.exceptions.RequestException as e:
            print(f"\n请求失败 - 网络错误: {e}")
            return {"error": f"网络错误: {e}"}
    
    def send_get_request(self, endpoint: str, params: Optional[Dict[str, Any]] = None,
                       headers: Optional[Dict[str, str]] = None,
                       save_response: bool = False,
                       save_filename: Optional[str] = None) -> Dict[str, Any]:
        """发送GET请求
        
        Args:
            endpoint: API端点路径
            params: URL参数
            headers: 可选的请求头
            save_response: 是否保存响应到文件
            save_filename: 保存响应的文件名
            
        Returns:
            解析后的JSON响应
        """
        url = f"{self.base_url}{endpoint}"
        print(f"\n发送GET请求到: {url}")
        if params:
            print(f"URL参数: {json.dumps(params, ensure_ascii=False, indent=2)}")
        
        if headers:
            print(f"请求头: {json.dumps(headers, indent=2)}")
        
        try:
            response = self.session.get(url, params=params, headers=headers)
            response.raise_for_status()  # 如果状态码不是200，抛出异常
            
            # 尝试解析JSON响应
            try:
                result = response.json()
                print(f"\n响应状态码: {response.status_code}")
                print(f"响应数据: {json.dumps(result, ensure_ascii=False, indent=2)}")
                
                # 如果需要保存响应
                if save_response and result:
                    self.save_json_response(result, save_filename)
                    
                return result
            except json.JSONDecodeError:
                print(f"\n响应状态码: {response.status_code}")
                print(f"响应不是有效的JSON格式: {response.text[:500]}")
                return {"error": "无法解析JSON响应", "text": response.text[:500]}
                
        except requests.exceptions.HTTPError as e:
            print(f"\n请求失败 - HTTP错误: {e}")
            print(f"响应状态码: {e.response.status_code}")
            print(f"响应内容: {e.response.text[:500]}")
            return {"error": f"HTTP错误: {e}"}
        
        except requests.exceptions.RequestException as e:
            print(f"\n请求失败 - 网络错误: {e}")
            return {"error": f"网络错误: {e}"}
    
    def test_personas_list(self, lang: str = "zh-Hans", 
                          save_response: bool = False,
                          save_filename: Optional[str] = None) -> Dict[str, Any]:
        """测试获取Personas列表API
        
        Args:
            lang: 语言代码
            save_response: 是否保存响应到文件
            save_filename: 保存响应的文件名
            
        Returns:
            API响应
        """
        endpoint = "/api/personas/list"

        data = {"lang": lang}
        return self.send_post_request(endpoint, data, save_response=save_response, save_filename=save_filename)
    
    def test_copilots_list(self, lang: str = "zh-Hans", 
                          save_response: bool = False,
                          save_filename: Optional[str] = None) -> Dict[str, Any]:
        """测试获取Copilots列表API
        
        Args:
            lang: 语言代码
            save_response: 是否保存响应到文件
            save_filename: 保存响应的文件名
            
        Returns:
            API响应
        """
        endpoint = "/api/copilots/list"

        data = {"lang": lang}
        return self.send_post_request(endpoint, data, save_response=save_response, save_filename=save_filename)
    
    def test_license_detail(self, license_key: str,
                           save_response: bool = False,
                           save_filename: Optional[str] = None) -> Dict[str, Any]:
        """测试获取许可证详情API
        
        Args:
            license_key: 许可证密钥
            save_response: 是否保存响应到文件
            save_filename: 保存响应的文件名
            
        Returns:
            API响应
        """
        endpoint = "/api/license/detail"
        headers = {"Authorization": license_key}
        return self.send_get_request(endpoint, headers=headers, save_response=save_response, save_filename=save_filename)
    
    def test_persona_share_record(self, detail: Dict[str, Any],
                                save_response: bool = False,
                                save_filename: Optional[str] = None) -> Dict[str, Any]:
        """测试Persona分享记录API
        
        Args:
            detail: Persona分享记录数据
            save_response: 是否保存响应到文件
            save_filename: 保存响应的文件名
            
        Returns:
            API响应
        """
        endpoint = "/api/personas/share-record"
        data = {"detail": detail}
        return self.send_post_request(endpoint, data, save_response=save_response, save_filename=save_filename)

    def test_update_check(self, version: str, device_info: Dict[str, Any] = None,
                     save_response: bool = False,
                     save_filename: Optional[str] = None) -> Dict[str, Any]:
        """测试更新检查API
        
        Args:
            version: 当前版本号
            device_info: 设备信息
            save_response: 是否保存响应到文件
            save_filename: 保存响应的文件名
            
        Returns:
            API响应
        """
        endpoint = f"/api/update?version={version}"
        data = device_info or {
            "uuid": "test-device",
            "os": "windows",
            "allowReportingAndTracking": True
        }
        return self.send_post_request(endpoint, data, save_response=save_response, save_filename=save_filename)
    
    def test_mongodb_connection(self, save_response: bool = False,
                              save_filename: Optional[str] = None) -> Dict[str, Any]:
        """测试MongoDB连接状态
        
        Args:
            save_response: 是否保存响应到文件
            save_filename: 保存响应的文件名
            
        Returns:
            API响应
        """
        endpoint = "/api/system/mongodb-status"
        return self.send_get_request(endpoint, save_response=save_response, save_filename=save_filename)

    def test_mongodb_simple(self, save_response: bool = False,
                          save_filename: Optional[str] = None) -> Dict[str, Any]:
        """测试简单的MongoDB连接状态
        
        Args:
            save_response: 是否保存响应到文件
            save_filename: 保存响应的文件名
            
        Returns:
            API响应
        """
        endpoint = "/api/mongodb-simple-test"
        return self.send_get_request(endpoint, save_response=save_response, save_filename=save_filename)


def create_sample_share_data(output_file: str = "sample_share.json"):
    """创建示例分享数据并保存到文件
    
    Args:
        output_file: 输出文件名
    """
    sample_data = {
        "title": "高效学习提示词",
        "prompt": "我想要一个能帮助我高效学习新知识的提示词模板，包括如何分解复杂概念、如何建立知识联系以及如何进行有效的复习。这个提示词应该适用于各种学科，特别是编程和数学领域。",
        "language": "zh-Hans",
        "tags": ["学习", "效率", "知识管理"],
        "author": "测试用户"
    }
    
    # 保存到文件
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(sample_data, f, ensure_ascii=False, indent=2)
    
    print(f"\n示例分享数据已保存到: {os.path.abspath(output_file)}")
    return sample_data


def main():
    """主函数"""
    parser = argparse.ArgumentParser(description="API测试工具")
    parser.add_argument("--api", choices=["copilots", "personas", "license", "share", "update", "mongodb", "mongodb-simple"], 
                        help="要测试的API")
    parser.add_argument("--lang", default="zh-Hans", help="语言代码 (用于personas API)")
    parser.add_argument("--license", help="许可证密钥 (用于license API)")
    parser.add_argument("--url", default="https://api.ahaknow.com", help="API基础URL")
    parser.add_argument("--save", action="store_true", help="保存响应到JSON文件")
    parser.add_argument("--output", help="保存响应的文件名 (可选)")
    parser.add_argument("--detail", help="Persona分享记录数据的JSON文件路径 (用于share API)")
    parser.add_argument("--version", default="1.0.0", help="当前版本号 (用于update API)")
    parser.add_argument("--local", action="store_true", help="使用本地API")
    parser.add_argument("--port", type=int, default=6666, help="本地API端口号 (默认6666)")
    parser.add_argument("--create-sample", action="store_true", help="创建示例分享数据")
    parser.add_argument("--body", help="请求体JSON字符串或文件路径 (用于update API)")
    
    args = parser.parse_args()
    
    # 如果指定了创建示例分享数据
    if args.create_sample:
        sample_file = args.output or "sample_share.json"
        create_sample_share_data(sample_file)
        if not args.api:  # 如果没有指定API，则直接返回
            return
    
    # 如果没有指定API，但需要执行API测试，则报错
    if not args.api and not args.create_sample:
        parser.error("使用API测试功能时，--api参数是必需的")
    
    # 如果指定了使用本地API
    if args.local:
        base_url = f"http://localhost:{args.port}"
    else:
        base_url = args.url
    tester = ApiTester(base_url=base_url)
    
    print(f"使用API基础URL: {base_url}")
    
    if args.api == "personas":
        tester.test_personas_list(args.lang, save_response=args.save, save_filename=args.output)
    elif args.api == "copilots":
        tester.test_copilots_list(args.lang, save_response=args.save, save_filename=args.output)
    elif args.api == "license" and args.license:
        tester.test_license_detail(args.license, save_response=args.save, save_filename=args.output)
    elif args.api == "update":
        # 处理自定义请求体
        device_info = None
        if args.body:
            if os.path.isfile(args.body):
                with open(args.body, 'r', encoding='utf-8') as f:
                    device_info = json.load(f)
            else:
                try:
                    device_info = json.loads(args.body)
                except json.JSONDecodeError:
                    print(f"错误: 无法解析JSON请求体: {args.body}")
                    return
        tester.test_update_check(args.version, device_info, save_response=args.save, save_filename=args.output)
    elif args.api == "mongodb":
        tester.test_mongodb_connection(save_response=args.save, save_filename=args.output)
    elif args.api == "mongodb-simple":
        tester.test_mongodb_simple(save_response=args.save, save_filename=args.output)
    elif args.api == "share":
        # 处理分享数据
        if args.detail:
            # 从文件读取Persona分享记录数据
            try:
                with open(args.detail, 'r', encoding='utf-8') as f:
                    detail_data = json.load(f)
                tester.test_persona_share_record(detail_data, save_response=args.save, save_filename=args.output)
            except (json.JSONDecodeError, FileNotFoundError) as e:
                print(f"错误: 无法读取Persona分享记录数据: {e}")
        else:
            # 如果没有提供分享数据，创建一个示例并使用它
            print("未提供分享数据，使用示例数据...")
            sample_data = create_sample_share_data("temp_sample_share.json")
            tester.test_persona_share_record(sample_data, save_response=args.save, save_filename=args.output)
    else:
        if args.api == "license":
            print("错误: 使用license API时必须提供--license参数")


if __name__ == "__main__":
    main()